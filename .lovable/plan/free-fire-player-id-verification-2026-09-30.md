# Free Fire Player ID verification

Add a live name check to the Free Fire page, working the same way as the Mobile Legends one: the customer types their Player ID, the store asks Ez2Topup who it belongs to, and shows the player's name before they can pay.

## What customers will see
- Free Fire page, step 1: once the Player ID is at least 6 digits, a "Check player name" button appears. It runs by itself shortly after they stop typing.
- If it works: a green "Account verified" box with the player name (and region, e.g. Singapore).
- While checking: "Checking your account...".
- If it fails: a plain message with a "Try again" button:
  - Wrong or unknown ID: "We couldn't find a Free Fire account with this Player ID. Please check it and try again."
  - Service slow or down: "We couldn't check your Player ID right now. Please try again in a moment."
- Changing the ID clears the verified name, so it has to be checked again.
- "Pay now" stays locked until the ID is verified. The verified name is saved with the order so your team can see it.
- The current fake "Verify Player UID" button (it only counted digits) is removed.

## Keys
Your two Free Fire keys are saved on the server as "apikey of ff" and "secret key of ff". They stay on the server and never reach the browser. If the server can't read names with spaces, I'll copy them to FF_VERIFY_API_KEY / FF_VERIFY_SECRET (this needs one quick step from you to paste the values).

## Testing
1. Call Ez2Topup directly from the server with a real Player ID and confirm a real name comes back.
2. Try a wrong ID, a too-short ID, letters, and a forced timeout, and confirm each shows the right friendly message.
3. Open the Free Fire page in a test browser, enter an ID, and confirm the name appears and Pay unlocks; change the ID and confirm it locks again.

I need one real Free Fire Player ID to test with (for example your own). If you don't send one, I'll use a public test ID.

## Technical details
- New edge function `ff-verify` (verify_jwt false, rate-limited per IP): validates `player_id` (6–15 digits), builds params `{api_key, player_id}`, sorts keys, `URLSearchParams` string, HMAC-SHA256 hex with the secret (Web Crypto), GET `https://ez2topup.com/api/v1/verify/freefire.php?...&sign=...`, `AbortSignal.timeout(10000)`. Maps `{success:true,data:{username,region}}` → `{ok:true, name (trimmed), region}`; `{success:false,error}` → `{ok:false, code:"not_found"}`; timeout/5xx/bad JSON → `code:"unavailable"`. Raw responses logged server-side only.
- `src/lib/ffVerifyApi.ts`: `verifyFreeFirePlayer(id)` via `supabase.functions.invoke`, returns friendly text.
- `UserInputForm.tsx`: debounced auto check, states verified/verifying/error, reports `playerName` to parent; `FreefireDiamond.tsx` requires verified name for `canReviewOrder` and stores `player_name` in `product_details`.
- Keeps existing route/view structure; lucide icons only, no images.
