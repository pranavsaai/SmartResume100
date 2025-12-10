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
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;

@RestController
@RequestMapping("/api")
public class ResumeController {

    @Autowired
    private FileStorageService storage;

    @Autowired
    private NlpClient nlpClient;

    // Upload resume file, store and parse via Python service
    @PostMapping("/resumes/upload")
    public ResponseEntity<?> uploadResume(@RequestParam("file") MultipartFile file) {
        try {
            String storedName = storage.store(file);
            File diskFile = storage.load(storedName).toFile();
            ParseResponse parsed = nlpClient.parseResume(diskFile);

            // --- SAVE parsed text to a .txt file next to the uploaded PDF ---
            try {
                String txtFilename;
                if (storedName.toLowerCase().endsWith(".pdf")) {
                    txtFilename = storedName.substring(0, storedName.length() - 4) + ".txt";
                } else {
                    txtFilename = storedName + ".txt";
                }
                Path textPath = storage.load(txtFilename);
                String textToWrite = parsed.getText_excerpt() != null ? parsed.getText_excerpt() : "";
                Files.writeString(textPath, textToWrite, StandardOpenOption.CREATE, StandardOpenOption.TRUNCATE_EXISTING);
            } catch (Exception e) {
                // Don't fail the upload if saving text fails — log and continue
                System.err.println("Warning: failed to save parsed text: " + e.getMessage());
            }
            // ----------------------------------------------------------------

            // return file reference + parse result
            return ResponseEntity.ok().body(parsed);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Upload failed: " + e.getMessage());
        }
    }

    // Score resume against a job description.
    // Either send resume_text directly, or resume_filename which will be read from disk
    @PostMapping("/resumes/score")
    public ResponseEntity<?> score(@RequestBody ScoreRequestBody body) {
        try {
            String resumeText = body.getResume_text();
            if ((resumeText == null || resumeText.isBlank()) && body.getResume_filename() != null) {
                // read from stored file (supports .txt saved during upload)
                resumeText = storage.readFileText(body.getResume_filename());
            }
            if (resumeText == null) return ResponseEntity.badRequest().body("resume_text or resume_filename required");

            com.example.backend.model.ScoreRequest req = new com.example.backend.model.ScoreRequest();
            req.setResume_text(resumeText);
            req.setJob_description(body.getJob_description());
            ScoreResponse res = nlpClient.scoreText(req);
            return ResponseEntity.ok(res);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Scoring failed: " + e.getMessage());
        }
    }

    // small request body wrapper class
    public static class ScoreRequestBody {
        private String resume_text;
        private String job_description;
        private String resume_filename;

        public String getResume_text() { return resume_text; }
        public void setResume_text(String resume_text) { this.resume_text = resume_text; }
        public String getJob_description() { return job_description; }
        public void setJob_description(String job_description) { this.job_description = job_description; }
        public String getResume_filename() { return resume_filename; }
        public void setResume_filename(String resume_filename) { this.resume_filename = resume_filename; }
    }
}
