package com.example.backend.service;

import com.example.backend.model.ParseResponse;
import com.example.backend.model.ScoreRequest;
import com.example.backend.model.ScoreResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.BodyInserters;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.io.File;

@Service
public class NlpClient {
    private final WebClient webClient;

    public NlpClient(@Value("${nlp.service.url}") String baseUrl) {
        this.webClient = WebClient.builder()
                .baseUrl(baseUrl)
                .build();
    }

    // Calls Python /parse with multipart file
    public ParseResponse parseResume(File file) {
        FileSystemResource resource = new FileSystemResource(file);
        Mono<ParseResponse> resp = this.webClient.post()
                .uri("/parse")
                .contentType(MediaType.MULTIPART_FORM_DATA)
                .body(BodyInserters.fromMultipartData("file", resource))
                .retrieve()
                .bodyToMono(ParseResponse.class);
        return resp.block();
    }

    // Calls Python /score with JSON payload
    public ScoreResponse scoreText(ScoreRequest req) {
        Mono<ScoreResponse> resp = this.webClient.post()
                .uri("/score")
                .contentType(MediaType.APPLICATION_JSON)
                .bodyValue(req)
                .retrieve()
                .bodyToMono(ScoreResponse.class);
        return resp.block();
    }
}
