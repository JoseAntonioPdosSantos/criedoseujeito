# One image for each program (decision 0038), from a single build. A program whose
# code did not change gets the same image, and its container is left running.
FROM golang:1.26-alpine AS build
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 go build -trimpath -buildvcs=false -o /out/ ./cmd/...

FROM alpine:3.22
ARG PROGRAM
COPY --from=build /out/${PROGRAM} /usr/local/bin/program
ENTRYPOINT ["/usr/local/bin/program"]
