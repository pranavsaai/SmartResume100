package com.example.backend.controller;

import com.example.backend.model.ParseResponse;
import com.example.backend.model.ScoreRequest;
import com.example.backend.model.ScoreResponse;
import com.example.backend.service.NlpClient;
import com.example.backend.util.FileStorageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:5173") // Allow Vite dev server
public class ResumeController {

    @Autowired
    private FileStorageService storage;

    @Autowired
    private NlpClient nlpClient;

    @PostMapping("/resumes/upload")
    public ResponseEntity<?> uploadResume(@RequestParam("file") MultipartFile file) {
        try {
            if (file.isEmpty()) {
                return ResponseEntity.badRequest().body("File is empty");
            }
            String storedName = storage.store(file);
            File diskFile = storage.load(storedName).toFile();
            ParseResponse parsed = nlpClient.parseResume(diskFile);

            // Save extracted text for later scoring
            if (parsed.getText_excerpt() != null && !parsed.getText_excerpt().isBlank()) {
                String txtName = storedName.replace(".pdf", ".txt").replace(".docx", ".txt");
                storage.saveText(txtName, parsed.getText_excerpt());
            }

            return ResponseEntity.ok(parsed);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body("Upload failed: " + e.getMessage());
        }
    }

    @PostMapping("/resumes/score")
    public ResponseEntity<?> score(@RequestBody ScoreRequestBody body) {
        try {
            String resumeText = body.getResume_text();
            if ((resumeText == null || resumeText.isBlank()) && body.getResume_filename() != null) {
                resumeText = storage.readFileText(body.getResume_filename());
            }
            if (resumeText == null || resumeText.isBlank()) {
                return ResponseEntity.badRequest().body("resume_text or valid resume_filename required");
            }

            ScoreRequest req = new ScoreRequest();
            req.setResume_text(resumeText);
            req.setJob_description(body.getJob_description());
            ScoreResponse res = nlpClient.scoreText(req);
            return ResponseEntity.ok(res);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body("Scoring failed: " + e.getMessage());
        }
    }

    // Moved outside to fix compilation
    public static class ScoreRequestBody {
        private String resume_text;
        private String job_description;
        private String resume_filename;

        // getters and setters
        public String getResume_text() { return resume_text; }
        public void setResume_text(String v) { this.resume_text = v; }
        public String getJob_description() { return job_description; }
        public void setJob_description(String v) { this.job_description = v; }
        public String getResume_filename() { return resume_filename; }
        public void setResume_filename(String v) { this.resume_filename = v; }
    }
}