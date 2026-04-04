package com.smartcampus.service;

import com.smartcampus.dto.admin.AdminAnalyticsResponse;
import com.smartcampus.dto.admin.AdminInsightResponse;
import com.smartcampus.dto.admin.ChartPointResponse;
import com.smartcampus.dto.admin.StudentPerformanceResponse;
import com.smartcampus.dto.admin.SubjectInsightResponse;
import com.smartcampus.dto.user.DashboardStatsResponse;
import com.smartcampus.entity.ComplaintStatus;
import com.smartcampus.entity.Mark;
import com.smartcampus.entity.Student;
import com.smartcampus.entity.User;
import com.smartcampus.entity.UserStatus;
import com.smartcampus.repository.AnnouncementRepository;
import com.smartcampus.repository.ComplaintRepository;
import com.smartcampus.repository.CourseRepository;
import com.smartcampus.repository.DepartmentRepository;
import com.smartcampus.repository.ExamRepository;
import com.smartcampus.repository.FacultyRepository;
import com.smartcampus.repository.MarkRepository;
import com.smartcampus.repository.NotificationRepository;
import com.smartcampus.repository.StudentRepository;
import com.smartcampus.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final FacultyRepository facultyRepository;
    private final DepartmentRepository departmentRepository;
    private final CourseRepository courseRepository;
    private final AnnouncementRepository announcementRepository;
    private final ExamRepository examRepository;
    private final MarkRepository markRepository;
    private final ComplaintRepository complaintRepository;
    private final NotificationRepository notificationRepository;
    private final SystemSettingService systemSettingService;
    private final FileStorageService fileStorageService;

    public DashboardService(UserRepository userRepository,
                            StudentRepository studentRepository,
                            FacultyRepository facultyRepository,
                            DepartmentRepository departmentRepository,
                            CourseRepository courseRepository,
                            AnnouncementRepository announcementRepository,
                            ExamRepository examRepository,
                            MarkRepository markRepository,
                            ComplaintRepository complaintRepository,
                            NotificationRepository notificationRepository,
                            SystemSettingService systemSettingService,
                            FileStorageService fileStorageService) {
        this.userRepository = userRepository;
        this.studentRepository = studentRepository;
        this.facultyRepository = facultyRepository;
        this.departmentRepository = departmentRepository;
        this.courseRepository = courseRepository;
        this.announcementRepository = announcementRepository;
        this.examRepository = examRepository;
        this.markRepository = markRepository;
        this.complaintRepository = complaintRepository;
        this.notificationRepository = notificationRepository;
        this.systemSettingService = systemSettingService;
        this.fileStorageService = fileStorageService;
    }

    public DashboardStatsResponse getAdminStats() {
        double passingMarks = systemSettingService.getEntity().getPassingMarks();
        List<Mark> marks = markRepository.findAll();
        long passCount = marks.stream().filter(mark -> percentage(mark) >= passingMarks).count();
        long failCount = marks.size() - passCount;

        return new DashboardStatsResponse(
                userRepository.count(),
                studentRepository.count(),
                facultyRepository.count(),
                departmentRepository.count(),
                courseRepository.count(),
                announcementRepository.count(),
                userRepository.countByStatus(UserStatus.PENDING),
                examRepository.count(),
                passCount,
                failCount,
                complaintRepository.countByStatus(ComplaintStatus.OPEN),
                notificationRepository.countByReadFlagFalse(),
                fileStorageService.totalStorageBytes()
        );
    }

    public AdminAnalyticsResponse getAdminAnalytics() {
        List<User> users = userRepository.findAll();
        List<Mark> marks = markRepository.findAll();
        double passingMarks = systemSettingService.getEntity().getPassingMarks();

        List<ChartPointResponse> monthlyRegistrations = buildMonthlyRegistrations(users);
        long passCount = marks.stream().filter(mark -> percentage(mark) >= passingMarks).count();
        long failCount = marks.size() - passCount;
        List<ChartPointResponse> passFailDistribution = List.of(
                new ChartPointResponse("Pass", passCount),
                new ChartPointResponse("Fail", failCount)
        );

        List<StudentPerformanceResponse> rankedStudents = buildStudentPerformance(marks);
        List<StudentPerformanceResponse> topPerformers = rankedStudents.stream().limit(5).toList();
        List<StudentPerformanceResponse> lowPerformers = rankedStudents.stream()
                .sorted(Comparator.comparingDouble(StudentPerformanceResponse::averageScore))
                .limit(5)
                .toList();

        List<SubjectInsightResponse> subjectInsights = buildSubjectInsights(marks, passingMarks);
        List<AdminInsightResponse> insights = buildInsights(subjectInsights, lowPerformers, users);

        return new AdminAnalyticsResponse(monthlyRegistrations, passFailDistribution, topPerformers, lowPerformers, subjectInsights, insights);
    }

    private List<ChartPointResponse> buildMonthlyRegistrations(List<User> users) {
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MMM yyyy", Locale.ENGLISH);
        Map<YearMonth, Long> counts = new LinkedHashMap<>();
        YearMonth current = YearMonth.now();
        for (int i = 5; i >= 0; i--) {
            counts.put(current.minusMonths(i), 0L);
        }

        for (User user : users) {
            if (user.getCreatedAt() == null) {
                continue;
            }
            YearMonth month = YearMonth.from(user.getCreatedAt());
            if (counts.containsKey(month)) {
                counts.put(month, counts.get(month) + 1);
            }
        }

        return counts.entrySet().stream()
                .map(entry -> new ChartPointResponse(entry.getKey().format(formatter), entry.getValue()))
                .toList();
    }

    private List<StudentPerformanceResponse> buildStudentPerformance(List<Mark> marks) {
        Map<Long, List<Mark>> grouped = marks.stream().collect(Collectors.groupingBy(mark -> mark.getStudent().getId()));
        return grouped.values().stream()
                .map(studentMarks -> {
                    Mark sample = studentMarks.get(0);
                    double average = studentMarks.stream().mapToDouble(this::percentage).average().orElse(0);
                    double passRate = studentMarks.stream().filter(mark -> percentage(mark) >= systemSettingService.getEntity().getPassingMarks()).count() * 100.0 / studentMarks.size();
                    Student student = sample.getStudent();
                    return new StudentPerformanceResponse(
                            student.getId(),
                            student.getUser().getName(),
                            student.getRollNumber(),
                            student.getDepartment().getName(),
                            round(average),
                            studentMarks.size(),
                            round(passRate)
                    );
                })
                .sorted(Comparator.comparingDouble(StudentPerformanceResponse::averageScore).reversed())
                .toList();
    }

    private List<SubjectInsightResponse> buildSubjectInsights(List<Mark> marks, double passingMarks) {
        Map<Long, List<Mark>> grouped = marks.stream().collect(Collectors.groupingBy(mark -> mark.getCourse().getId()));
        return grouped.values().stream()
                .map(courseMarks -> {
                    Mark sample = courseMarks.get(0);
                    double average = courseMarks.stream().mapToDouble(this::percentage).average().orElse(0);
                    double passRate = courseMarks.stream().filter(mark -> percentage(mark) >= passingMarks).count() * 100.0 / courseMarks.size();
                    return new SubjectInsightResponse(
                            sample.getCourse().getId(),
                            sample.getCourse().getCourseCode(),
                            sample.getCourse().getTitle(),
                            round(average),
                            round(passRate),
                            courseMarks.size()
                    );
                })
                .sorted(Comparator.comparingDouble(SubjectInsightResponse::averageScore))
                .toList();
    }

    private List<AdminInsightResponse> buildInsights(List<SubjectInsightResponse> subjects,
                                                     List<StudentPerformanceResponse> lowPerformers,
                                                     List<User> users) {
        List<AdminInsightResponse> insights = new ArrayList<>();
        subjects.stream().filter(subject -> subject.passRate() < 70).limit(3)
                .forEach(subject -> insights.add(new AdminInsightResponse(
                        "warning",
                        String.format("%.0f%% students failed or remain below target in %s.", 100 - subject.passRate(), subject.courseTitle())
                )));

        lowPerformers.stream().limit(2)
                .forEach(student -> insights.add(new AdminInsightResponse(
                        "info",
                        String.format("%s is averaging %.0f%% and may need academic intervention.", student.studentName(), student.averageScore())
                )));

        long disabledUsers = users.stream().filter(user -> !user.isEnabled()).count();
        if (disabledUsers > 0) {
            insights.add(new AdminInsightResponse("info", disabledUsers + " user accounts are currently disabled."));
        }

        if (insights.isEmpty()) {
            insights.add(new AdminInsightResponse("success", "No critical academic or operational alerts right now."));
        }
        return insights;
    }

    private double percentage(Mark mark) {
        return mark.getMaxScore() == 0 ? 0 : (mark.getScore() / mark.getMaxScore()) * 100.0;
    }

    private double round(double value) {
        return Math.round(value * 10.0) / 10.0;
    }
}
