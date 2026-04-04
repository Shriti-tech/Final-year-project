package com.smartcampus.service;

import com.smartcampus.dto.chatbot.ChatMessageResponse;
import com.smartcampus.dto.chatbot.ChatbotRequest;
import com.smartcampus.dto.chatbot.ChatbotResponse;
import com.smartcampus.entity.ChatMessage;
import com.smartcampus.entity.ChatMessageSender;
import com.smartcampus.entity.Exam;
import com.smartcampus.entity.Mark;
import com.smartcampus.entity.Student;
import com.smartcampus.entity.User;
import com.smartcampus.exception.BadRequestException;
import com.smartcampus.repository.ChatMessageRepository;
import com.smartcampus.repository.MarkRepository;
import com.smartcampus.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.stream.Collectors;

@Service
public class ChatbotService {

    private static final DateTimeFormatter EXAM_DATE_FORMAT = DateTimeFormatter.ofPattern("dd MMMM", Locale.ENGLISH);
    private static final DateTimeFormatter TIME_FORMAT = DateTimeFormatter.ofPattern("hh:mm a", Locale.ENGLISH);

    private final CurrentUserService currentUserService;
    private final StudentService studentService;
    private final UserRepository userRepository;
    private final MarkRepository markRepository;
    private final ExamService examService;
    private final ChatMessageRepository chatMessageRepository;
    private final OpenAiChatService openAiChatService;

    public ChatbotService(CurrentUserService currentUserService,
                          StudentService studentService,
                          UserRepository userRepository,
                          MarkRepository markRepository,
                          ExamService examService,
                          ChatMessageRepository chatMessageRepository,
                          OpenAiChatService openAiChatService) {
        this.currentUserService = currentUserService;
        this.studentService = studentService;
        this.userRepository = userRepository;
        this.markRepository = markRepository;
        this.examService = examService;
        this.chatMessageRepository = chatMessageRepository;
        this.openAiChatService = openAiChatService;
    }

    public ChatbotResponse chat(ChatbotRequest request) {
        Student student = studentService.getCurrentStudentEntity();
        if (!student.getUser().getId().equals(request.userId())) {
            throw new BadRequestException("You can access only your own chatbot data");
        }

        User user = userRepository.findById(currentUserService.getCurrentUserId()).orElseThrow();
        saveMessage(user, ChatMessageSender.USER, request.message().trim());

        List<Mark> marks = markRepository.findByStudent_Id(student.getId());
        List<Exam> upcomingExams = examService.findUpcomingEntitiesForStudent(student);
        String normalized = request.message().trim().toLowerCase(Locale.ENGLISH);

        boolean aiPowered = false;
        String reply;

        if (containsAny(normalized, "exam", "test", "paper")) {
            reply = buildExamReply(upcomingExams);
        } else if (containsAny(normalized, "mark", "score", "grade", "result")) {
            reply = buildMarksReply(marks);
        } else if (containsAny(normalized, "study", "prepare", "improve", "weak")) {
            reply = buildStudyReply(marks);
        } else if (openAiChatService.isAvailable()) {
            aiPowered = true;
            reply = openAiChatService.generateReply(buildSystemPrompt(student, marks, upcomingExams), request.message().trim());
        } else {
            reply = buildContextualFallback(marks, upcomingExams);
        }

        saveMessage(user, ChatMessageSender.ASSISTANT, reply);
        return new ChatbotResponse(reply, aiPowered, getHistoryForCurrentStudent());
    }

    public List<ChatMessageResponse> getHistoryForCurrentStudent() {
        Long userId = currentUserService.getCurrentUserId();
        return chatMessageRepository.findTop50ByUser_IdOrderByCreatedAtDesc(userId).stream()
                .sorted(Comparator.comparing(ChatMessage::getCreatedAt))
                .map(this::toResponse)
                .toList();
    }

    private void saveMessage(User user, ChatMessageSender sender, String text) {
        ChatMessage message = new ChatMessage();
        message.setUser(user);
        message.setSender(sender);
        message.setMessage(text);
        message.setCreatedAt(LocalDateTime.now());
        chatMessageRepository.save(message);
    }

    private String buildExamReply(List<Exam> upcomingExams) {
        if (upcomingExams.isEmpty()) {
            return "You do not have any upcoming exams scheduled yet.";
        }

        Exam nextExam = upcomingExams.get(0);
        return String.format(
                "Your next exam is %s for %s on %s from %s to %s in room %s.",
                nextExam.getExamName(),
                nextExam.getCourse().getTitle(),
                nextExam.getExamDate().format(EXAM_DATE_FORMAT),
                nextExam.getStartTime().format(TIME_FORMAT),
                nextExam.getEndTime().format(TIME_FORMAT),
                nextExam.getRoomNumber()
        );
    }

    private String buildMarksReply(List<Mark> marks) {
        if (marks.isEmpty()) {
            return "No marks have been uploaded yet for your profile.";
        }

        String summary = marks.stream()
                .sorted(Comparator.comparing(mark -> mark.getCourse().getCourseCode()))
                .map(mark -> {
                    int percentage = mark.getMaxScore() > 0 ? (int) Math.round((mark.getScore() / mark.getMaxScore()) * 100) : 0;
                    return String.format(
                            "%s: %s scored %.0f/%.0f (%d%%, grade %s)",
                            mark.getCourse().getCourseCode(),
                            mark.getAssessmentName(),
                            mark.getScore(),
                            mark.getMaxScore(),
                            percentage,
                            mark.getGrade()
                    );
                })
                .collect(Collectors.joining("; "));

        return "Here are your current marks: " + summary + ".";
    }

    private String buildStudyReply(List<Mark> marks) {
        if (marks.isEmpty()) {
            return "I need some marks data before I can suggest weak subjects. Once faculty upload marks, ask again and I will highlight what to focus on.";
        }

        List<MarkInsight> weakestSubjects = marks.stream()
                .map(mark -> new MarkInsight(mark, mark.getMaxScore() > 0 ? (mark.getScore() / mark.getMaxScore()) * 100 : 0))
                .sorted(Comparator.comparingDouble(MarkInsight::percentage))
                .limit(3)
                .toList();

        String focus = weakestSubjects.stream()
                .map(insight -> String.format(
                        "%s (%d%% in %s)",
                        insight.mark().getCourse().getTitle(),
                        Math.round(insight.percentage()),
                        insight.mark().getAssessmentName()
                ))
                .collect(Collectors.joining(", "));

        return "You should focus first on " + focus + ". Start with the lowest-scoring subject, review recent class notes, and solve one short practice set for each topic today.";
    }

    private String buildContextualFallback(List<Mark> marks, List<Exam> upcomingExams) {
        String examPart = upcomingExams.isEmpty()
                ? "No upcoming exam is scheduled yet."
                : "Your next exam is " + upcomingExams.get(0).getCourse().getTitle() + " on " + upcomingExams.get(0).getExamDate().format(EXAM_DATE_FORMAT) + ".";

        String marksPart;
        if (marks.isEmpty()) {
            marksPart = "Marks are not available yet.";
        } else {
            Mark weakest = marks.stream()
                    .min(Comparator.comparingDouble(mark -> mark.getMaxScore() > 0 ? mark.getScore() / mark.getMaxScore() : Double.MAX_VALUE))
                    .orElse(null);
            marksPart = weakest == null
                    ? "Marks are available in your profile."
                    : "Your lowest current performance is in " + weakest.getCourse().getTitle() + ".";
        }

        return examPart + " " + marksPart + " You can ask me things like 'When is my next exam?', 'Show my marks', or 'What should I study?'.";
    }

    private String buildSystemPrompt(Student student, List<Mark> marks, List<Exam> upcomingExams) {
        String markContext = marks.isEmpty()
                ? "No marks available."
                : marks.stream()
                .map(mark -> String.format(
                        "%s | %s | %.2f/%.2f | grade %s",
                        mark.getCourse().getTitle(),
                        mark.getAssessmentName(),
                        mark.getScore(),
                        mark.getMaxScore(),
                        mark.getGrade()
                ))
                .collect(Collectors.joining("\n"));

        String examContext = upcomingExams.isEmpty()
                ? "No upcoming exams available."
                : upcomingExams.stream()
                .limit(5)
                .map(exam -> String.format(
                        "%s | %s | %s | %s-%s | room %s",
                        exam.getCourse().getTitle(),
                        exam.getExamName(),
                        exam.getExamDate(),
                        exam.getStartTime(),
                        exam.getEndTime(),
                        exam.getRoomNumber()
                ))
                .collect(Collectors.joining("\n"));

        return """
                You are a student support chatbot for a smart campus management system.
                Answer only from the provided campus data.
                If data is unavailable, say that clearly and do not invent facts.
                Keep replies concise, supportive, and directly useful to the student.

                Student:
                Name: %s
                Department: %s
                Batch Year: %s

                Marks:
                %s

                Upcoming Exams:
                %s
                """.formatted(
                student.getUser().getName(),
                student.getDepartment().getName(),
                student.getBatchYear(),
                markContext,
                examContext
        );
    }

    private boolean containsAny(String text, String... keywords) {
        for (String keyword : keywords) {
            if (text.contains(keyword)) {
                return true;
            }
        }
        return false;
    }

    private ChatMessageResponse toResponse(ChatMessage message) {
        return new ChatMessageResponse(
                message.getId(),
                message.getSender().name(),
                message.getMessage(),
                message.getCreatedAt()
        );
    }

    private record MarkInsight(Mark mark, double percentage) {
    }
}
