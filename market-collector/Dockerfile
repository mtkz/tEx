# Build stage: compile a static binary.
FROM golang:1.25-alpine AS build

WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/market-collector ./cmd/market-collector

# Runtime stage: small image with CA certificates for the exchange APIs.
FROM alpine:3.20

RUN apk add --no-cache ca-certificates tzdata \
    && adduser -D -u 10001 app

COPY --from=build /out/market-collector /usr/local/bin/market-collector
COPY config /app/config

WORKDIR /app
USER app
EXPOSE 8090

ENTRYPOINT ["market-collector"]
