package com.examseating;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.mongodb.repository.config.EnableMongoRepositories;

@SpringBootApplication
@EnableMongoRepositories
public class ExamSeatingApplication {

    public static void main(String[] args) {
        SpringApplication.run(ExamSeatingApplication.class, args);
    }
}
