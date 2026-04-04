package com.smartcampus.dto.admin;

import java.util.List;

public record AdminAnalyticsResponse(
        List<ChartPointResponse> monthlyRegistrations,
        List<ChartPointResponse> passFailDistribution,
        List<StudentPerformanceResponse> topPerformers,
        List<StudentPerformanceResponse> lowPerformers,
        List<SubjectInsightResponse> subjectInsights,
        List<AdminInsightResponse> insights
) {
}
