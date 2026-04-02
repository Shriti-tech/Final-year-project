package com.smartcampus.service;

import com.smartcampus.dto.schedule.ScheduleRequest;
import com.smartcampus.dto.schedule.ScheduleResponse;
import com.smartcampus.entity.Schedule;
import com.smartcampus.exception.BadRequestException;
import com.smartcampus.exception.ResourceNotFoundException;
import com.smartcampus.repository.ScheduleRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ScheduleService {

    private final ScheduleRepository scheduleRepository;
    private final CourseService courseService;
    private final FacultyService facultyService;

    public ScheduleService(ScheduleRepository scheduleRepository,
                           CourseService courseService,
                           FacultyService facultyService) {
        this.scheduleRepository = scheduleRepository;
        this.courseService = courseService;
        this.facultyService = facultyService;
    }

    public ScheduleResponse create(ScheduleRequest request) {
        validateTime(request);
        Schedule schedule = new Schedule();
        populate(schedule, request);
        return toResponse(scheduleRepository.save(schedule));
    }

    public List<ScheduleResponse> findAll() {
        return scheduleRepository.findAll().stream().map(this::toResponse).toList();
    }

    public List<ScheduleResponse> findByFaculty(Long facultyId) {
        return scheduleRepository.findByFaculty_Id(facultyId).stream().map(this::toResponse).toList();
    }

    public ScheduleResponse update(Long id, ScheduleRequest request) {
        validateTime(request);
        Schedule schedule = getEntity(id);
        populate(schedule, request);
        return toResponse(scheduleRepository.save(schedule));
    }

    public void delete(Long id) {
        scheduleRepository.delete(getEntity(id));
    }

    public Schedule getEntity(Long id) {
        return scheduleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Schedule not found"));
    }

    private void validateTime(ScheduleRequest request) {
        if (!request.endTime().isAfter(request.startTime())) {
            throw new BadRequestException("End time must be after start time");
        }
    }

    private void populate(Schedule schedule, ScheduleRequest request) {
        schedule.setCourse(courseService.getEntity(request.courseId()));
        schedule.setFaculty(facultyService.getEntity(request.facultyId()));
        schedule.setDayOfWeek(request.dayOfWeek());
        schedule.setStartTime(request.startTime());
        schedule.setEndTime(request.endTime());
        schedule.setRoomNumber(request.roomNumber());
    }

    private ScheduleResponse toResponse(Schedule schedule) {
        return new ScheduleResponse(
                schedule.getId(),
                schedule.getCourse().getId(),
                schedule.getCourse().getCourseCode(),
                schedule.getCourse().getTitle(),
                schedule.getFaculty().getId(),
                schedule.getFaculty().getUser().getName(),
                schedule.getDayOfWeek(),
                schedule.getStartTime(),
                schedule.getEndTime(),
                schedule.getRoomNumber()
        );
    }
}
