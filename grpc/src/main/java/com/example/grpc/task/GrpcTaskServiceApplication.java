package com.example.grpc.task;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class GrpcTaskServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(GrpcTaskServiceApplication.class, args);
        System.out.println("gRPC Task Service started on port 9090");
    }
}