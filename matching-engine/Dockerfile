FROM golang:1.25-alpine AS build
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /engine ./cmd/engine

FROM alpine:3.20
RUN adduser -D -u 10001 tex
WORKDIR /app
COPY --from=build /engine /app/engine
RUN mkdir -p /app/data && chown tex /app/data
USER tex
ENV ENGINE_ADDR=:8091 ENGINE_DATA_DIR=/app/data
EXPOSE 8091
ENTRYPOINT ["/app/engine"]
