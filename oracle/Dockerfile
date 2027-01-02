# Image for the `oracle` job (ADR 0018): DOSBox-X and a virtual display. Built in the job, never pushed to a registry.
# Base image by digest (debian:trixie-slim, linux/amd64 manifest list). DOSBox-X is the Debian package
# 2025.02.01+dfsg-3, checked by sha256 before it is installed.
# shortcut: the .deb URL is the live Debian pool, which drops old versions; when the build fails with a 404, pin the
# same file from snapshot.debian.org and keep the sha256. Node joins the image when B3 needs it (#6).
FROM debian@sha256:faa19aad47c2bab02ff384beff2e98af8a452d6a089015a639b502e123d48979
ARG DOSBOX_X_DEB=dosbox-x_2025.02.01+dfsg-3_amd64.deb
ARG DOSBOX_X_SHA256=41daf2db8afbf6bb3f7644eba86a28eab8fccfb8feb4960c969ec9352d8779aa
RUN apt-get update \
 && apt-get install -y --no-install-recommends ca-certificates curl xvfb xauth \
 && curl -fsSLo /tmp/dosbox-x.deb "https://deb.debian.org/debian/pool/main/d/dosbox-x/${DOSBOX_X_DEB}" \
 && echo "${DOSBOX_X_SHA256}  /tmp/dosbox-x.deb" | sha256sum -c - \
 && apt-get install -y --no-install-recommends /tmp/dosbox-x.deb \
 && rm -rf /tmp/dosbox-x.deb /var/lib/apt/lists/*
ENV TZ=UTC
