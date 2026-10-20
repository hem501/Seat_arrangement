# =====================================================================
# Root Multi-stage Dockerfile for Render Web Service Deployment
# Automatically builds the backend folder when deployed from repo root
# =====================================================================

# --- Stage 1: Build Application JAR ---
FROM maven:3.9.6-eclipse-temurin-17-alpine AS builder
WORKDIR /app

# Cache Maven dependencies layer
COPY backend/pom.xml .
RUN mvn dependency:go-offline -B || true

# Copy backend source code and embedded dataset files
COPY backend/src ./src
COPY backend/database ./database

# Package executable Spring Boot jar
RUN mvn clean package -DskipTests -B

# --- Stage 2: Minimal Production Runtime Image ---
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app

# Non-root security user
RUN addgroup -S spring && adduser -S spring -G spring
USER spring:spring

# Copy built jar from builder stage
COPY --from=builder /app/target/*.jar app.jar

# Render assigns dynamic PORT environment variable (default 5000)
ENV PORT=5000
EXPOSE ${PORT}

# Memory-optimized flags for Render Free Tier (512MB RAM)
ENTRYPOINT ["sh", "-c", "java -XX:+UseContainerSupport -XX:MaxRAMPercentage=75.0 -Xss512k -Dserver.port=${PORT:-5000} -Djava.security.egd=file:/dev/./urandom -jar app.jar"]
