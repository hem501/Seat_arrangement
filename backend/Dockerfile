# Multi-stage Dockerfile optimized for Render & Spring Boot 3 / Java 17

# --- Stage 1: Build JAR ---
FROM maven:3.9.6-eclipse-temurin-17-alpine AS builder
WORKDIR /app

# Cache Maven dependencies layer
COPY pom.xml .
RUN mvn dependency:go-offline -B || true

# Copy source code and embedded database files
COPY src ./src
COPY database ./database

# Package executable Spring Boot jar (skip unit tests for quick cloud deploy)
RUN mvn clean package -DskipTests -B

# --- Stage 2: Runtime Image ---
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app

# Create non-root system user for security
RUN addgroup -S spring && adduser -S spring -G spring
USER spring:spring

# Copy built jar from builder stage
COPY --from=builder /app/target/*.jar app.jar

# Render assigns dynamic PORT environment variable (default 5000)
ENV PORT=5000
EXPOSE ${PORT}

# Run Spring Boot app binding to Render's $PORT
ENTRYPOINT ["sh", "-c", "java -Dserver.port=${PORT:-5000} -Djava.security.egd=file:/dev/./urandom -jar app.jar"]
