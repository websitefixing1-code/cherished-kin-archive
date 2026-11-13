# Payment verification report

Live checks: 44 wallet dry runs passed; 41 of 44 unpaid QR requests succeeded. No real customer payment or diamond delivery was performed.

91 automated regression tests passed; preview loaded without browser runtime errors.

| Game | Pack | Wallet dry run | QR issuance |
|---|---|---|---|
| freefire | 25 Diamonds | Pass | Pass (unpaid) |
| mobile_legends | 55 Diamonds | Pass | Pass (unpaid) |
| mobile_legends | 165 Diamonds | Pass | Pass (unpaid) |
| freefire | 50 Diamonds | Pass | Pass (unpaid) |
| freefire | 115 Diamonds | Pass | Pass (unpaid) |
| mobile_legends | 275 Diamonds | Pass | Pass (unpaid) |
| freefire | 240 Diamonds | Pass | Pass (unpaid) |
| mobile_legends | 565 Diamonds | Pass | Pass (unpaid) |
| mobile_legends | 86 Diamonds | Pass | Pass (unpaid) |
| freefire | 355 Diamonds | Pass | Pass (unpaid) |
| mobile_legends | 172 Diamonds | Pass | Pass (unpaid) |
| freefire | 480 Diamonds | Pass | Pass (unpaid) |
| freefire | 610 Diamonds | Pass | Pass (unpaid) |
| mobile_legends | 257 Diamonds | Pass | Pass (unpaid) |
| freefire | 725 Diamonds | Pass | Pass (unpaid) |
| mobile_legends | 343 Diamonds | Pass | Pass (unpaid) |
| mobile_legends | 429 Diamonds | Pass | Pass (unpaid) |
| freefire | 850 Diamonds | Pass | Pass (unpaid) |
| freefire | 1090 Diamonds | Pass | Pass (unpaid) |
| mobile_legends | 514 Diamonds | Pass | Pass (unpaid) |
| mobile_legends | WEEKLY ELITE PACKAGE | Pass | Pass (unpaid) |
| freefire | 1240 Diamonds | Pass | Pass (unpaid) |
| mobile_legends | 706 Diamonds | Pass | Pass (unpaid) |
| freefire | 1595 Diamonds | Pass | Pass (unpaid) |
| freefire | 2090 Diamonds | Pass | Pass (unpaid) |
| mobile_legends | 1050 Diamonds | Pass | Pass (unpaid) |
| freefire | 2530 Diamonds | Pass | Pass (unpaid) |
| freefire | 5060 Diamonds | Pass | Pass (unpaid) |
| freefire | 10120 Diamonds | Pass | Pass (unpaid) |
| mobile_legends | 1412 Diamonds | Pass | Pass (unpaid) |
| mobile_legends | 2195 Diamonds | Pass | Pass (unpaid) |
| freefire | 50600 Diamonds | Pass | merchant_balance_low |
| mobile_legends | 3688 Diamonds | Pass | Pass (unpaid) |
| mobile_legends | 5532 Diamonds | Pass | merchant_balance_low |
| mobile_legends | 9288 Diamonds | Pass | merchant_balance_low |
| mobile_legends | Weekly Pass | Pass | Pass (unpaid) |
| mobile_legends | Twilight Pass | Pass | Pass (unpaid) |
| mobile_legends | Epic Monthly Package | Pass | Pass (unpaid) |
| mobile_legends | 3 Weekly Pass | Pass | Pass (unpaid) |
| mobile_legends | High-Value pass | Pass | Pass (unpaid) |
| freefire | Weekly Membership | Pass | Pass (unpaid) |
| freefire | Monthly Membership | Pass | Pass (unpaid) |
| freefire | Level Up Pass Full | Pass | Pass (unpaid) |
| freefire | Weekly Lite Membership | Pass | Pass (unpaid) |

## Limits and action required

- Merchant fee balance must cover FF 50600 Diamonds and ML 5532 / 9288 Diamonds. QR generation was refused for these packs.
- Three paid Free Fire orders are waiting for staff delivery; no automatic Free Fire supplier is configured.
- High-Value and Twilight passes remain manual. UG live health currently reports order availability, but paid delivery is unverified.
- Authenticated admin/customer UI cannot be checked with the external unmanaged session.
- One real 55-diamond Wallet Pay delivery requires the approved Player ID, Zone ID and funded customer account; no real QR payment is authorized.
- QR checks verify issuance, not payment settlement or delivery.
- Ambiguous provider creation is left pending and reconciled; blind retries were removed.
