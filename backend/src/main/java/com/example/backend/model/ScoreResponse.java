package com.example.backend.model;

import java.util.List;
import java.util.Map;

public class ScoreResponse {
    private Integer score;
    private List<String> matched;
    private List<String> missing;
    private Map<String,Object> detailed;
    private Integer semantic_score;
    private Integer blended_score;

    // getters and setters
    public Integer getScore() { return score; }
    public void setScore(Integer score) { this.score = score; }
    public List<String> getMatched() { return matched; }
    public void setMatched(List<String> matched) { this.matched = matched; }
    public List<String> getMissing() { return missing; }
    public void setMissing(List<String> missing) { this.missing = missing; }
    public Map<String, Object> getDetailed() { return detailed; }
    public void setDetailed(Map<String, Object> detailed) { this.detailed = detailed; }
    public Integer getSemantic_score() { return semantic_score; }
    public void setSemantic_score(Integer semantic_score) { this.semantic_score = semantic_score; }
    public Integer getBlended_score() { return blended_score; }
    public void setBlended_score(Integer blended_score) { this.blended_score = blended_score; }
}
