# Quarkus Backend Dockerfile
FROM registry.access.redhat.com/ubi8/openjdk-21:1.20

# Set working directory
WORKDIR /app

# Copy Maven wrapper and pom.xml
COPY mvnw mvnw.cmd pom.xml ./
COPY .mvn .mvn

# Download dependencies
RUN ./mvnw dependency:go-offline -B

# Copy source code
COPY src ./src

# Expose port
EXPOSE 8080

# Development mode with hot reload
CMD ["./mvnw", "quarkus:dev", "-Dquarkus.http.host=0.0.0.0"]

