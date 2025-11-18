# Environment Setup

Add the following variables to your local `.env` file (do not commit secrets):

```
# Public base URL where the app is accessible (used for Paystack callback)
# For local dev, leave as default or set to your tunnel URL (e.g., ngrok/Cloudflared)
NEXT_PUBLIC_BASE_URL=http://localhost:3000

# Paystack secret key from your dashboard (test or live)
PAYSTACK_SECRET_KEY=sk_test_xxxxxxxxxxxxxxxxxxxxxxxxx
```

Notes:
- Use a tunnel (ngrok, Cloudflared) to test callbacks from Paystack to your local machine by setting `NEXT_PUBLIC_BASE_URL` to the tunnel HTTPS URL.
- After setting variables, restart the dev server.
