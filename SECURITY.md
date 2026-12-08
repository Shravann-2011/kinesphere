# Security policy

Kinesphere's website is a marketing and appointment-enquiry site. We take
reports about its security seriously and appreciate responsible disclosure.

## Supported versions

Only the current production deployment (https://www.kinesphere.in) and the
default branch of this repository are supported. Older deployments are not
patched.

## Reporting a vulnerability

**Security contact: to be confirmed by Kinesphere before publishing.**
Until a dedicated address exists, use the repository's private vulnerability
reporting (GitHub → Security → Report a vulnerability) if it is enabled.
Please don't open a public issue for security problems.

Include:
- what you found and where (URL or file),
- steps to reproduce,
- the impact you believe it has.

Please don't include real patient or personal data in a report.

## What to expect

- Acknowledgement of your report: target timeline to be confirmed.
- We'll keep you updated while we investigate and fix, and credit you if you
  wish once the issue is resolved.

## Rules of engagement

- Test only against your own local copy of the site, not the live site.
- No denial-of-service, spam, social engineering or automated scanning of
  production.
- Don't access, modify or keep other people's data. If you encounter personal
  data, stop and report it.

We won't pursue action against good-faith research that follows these rules.

A draft `/.well-known/security.txt` (RFC 9116) is in
`security/security.txt.draft`; it goes live once the contact is confirmed.
