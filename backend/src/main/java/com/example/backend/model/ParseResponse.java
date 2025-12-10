package com.example.backend.model;

import java.util.List;

public class ParseResponse {
    private String filename;
    private String text_excerpt;
    private List<String> skills;
    private Integer years_experience_est;

    // getters & setters
    public String getFilename() { return filename; }
    public void setFilename(String filename) { this.filename = filename; }
    public String getText_excerpt() { return text_excerpt; }
    public void setText_excerpt(String text_excerpt) { this.text_excerpt = text_excerpt; }
    public List<String> getSkills() { return skills; }
    public void setSkills(List<String> skills) { this.skills = skills; }
    public Integer getYears_experience_est() { return years_experience_est; }
    public void setYears_experience_est(Integer years_experience_est) { this.years_experience_est = years_experience_est; }
}
