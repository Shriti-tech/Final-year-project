package com.smartcampus.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "system_settings")
public class SystemSetting {

    @Id
    private Long id = 1L;

    @Column(nullable = false, length = 180)
    private String systemName = "Smart Campus Management System";

    @Column(length = 600)
    private String logoUrl;

    @Column(nullable = false)
    private Double passingMarks = 40.0;

    @Column(nullable = false, length = 1000)
    private String allowedFileTypes = "application/pdf";

    @Column(length = 2000)
    private String examRules = "Standard campus assessment rules apply.";

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getSystemName() { return systemName; }
    public void setSystemName(String systemName) { this.systemName = systemName; }
    public String getLogoUrl() { return logoUrl; }
    public void setLogoUrl(String logoUrl) { this.logoUrl = logoUrl; }
    public Double getPassingMarks() { return passingMarks; }
    public void setPassingMarks(Double passingMarks) { this.passingMarks = passingMarks; }
    public String getAllowedFileTypes() { return allowedFileTypes; }
    public void setAllowedFileTypes(String allowedFileTypes) { this.allowedFileTypes = allowedFileTypes; }
    public String getExamRules() { return examRules; }
    public void setExamRules(String examRules) { this.examRules = examRules; }
}
