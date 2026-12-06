// Help guides: answers to what people search before and after buying
// electricity. Each is a real page in the app and prerendered for search.
import type { PageSeo } from "./site";

export const GUIDES_UPDATED = "6 December 2026";
export const GUIDES_UPDATED_ISO = "2026-12-06";

export type Guide = PageSeo & {
  heading: string;
  intro: string;
  steps?: string[]; // numbered how-to steps, when the guide is a procedure
  sections: [string, string[]][];
};

export const GUIDES_INDEX: PageSeo = {
  path: "/guides",
  title: "Prepaid Electricity Guides for Nigeria | Zenerlink",
  description:
    "How to buy and load prepaid electricity tokens, find your meter number, fix a token not received, and understand tariff bands.",
};

export const GUIDES: Guide[] = [
  {
    path: "/guides/buy-electricity-online",
    title: "How to Buy Prepaid Electricity Online in Nigeria | Zenerlink",
    description:
      "Buy a prepaid electricity token online for any Nigerian DisCo in a few steps: meter number, amount, bank transfer or wallet, token in seconds.",
    heading: "How to buy prepaid electricity online in Nigeria",
    intro:
      "You can recharge a prepaid meter from your phone without going to a vendor. On Zenerlink it takes a few steps and works for every DisCo, including Ikeja, Eko, Abuja, Ibadan, Enugu and Port Harcourt.",
    steps: [
      "Go to zenerlink.ng (or message the Zenerlink WhatsApp line) and choose your DisCo.",
      "Type the meter number. We check it with your DisCo and show the name registered on the meter, so you can confirm it before you pay.",
      "Enter the amount you want to buy.",
      "Pay by bank transfer to the account number shown (from any bank app or your bank’s USSD code), or from your Zenerlink wallet in one tap.",
      "Your 20-digit token appears on screen, in your account and in your chosen messages as soon as the DisCo issues it, usually within seconds.",
      "Type the 20 digits on your meter keypad and press Enter (on some meters the # key).",
    ],
    sections: [
      [
        "Before you pay",
        [
          "Always check the name shown for the meter. A token bought for the wrong meter number cannot be moved to another meter, and the DisCo will not reverse it.",
          "Your units depend on your DisCo’s tariff band and any debt on the meter. The estimate you see while typing is a guide; the units on your receipt are the DisCo’s own figure.",
        ],
      ],
      [
        "Save time next time",
        [
          "Create a free account to save your meters, keep every token you have bought, and pay from your wallet without a transfer each time.",
        ],
      ],
    ],
  },
  {
    path: "/guides/token-not-received",
    title: "Paid for Electricity but No Token? What to Do | Zenerlink",
    description:
      "Paid but your prepaid token has not arrived? Why it happens, where to find your token, and how refunds work on Zenerlink.",
    heading: "Paid for electricity but no token? What to do",
    intro:
      "Most tokens arrive within seconds. When one doesn’t, it is almost always because the payment hasn’t reached us yet or the DisCo is slow to issue the token. Your money is not lost.",
    steps: [
      "Check the order page or your Zenerlink account. If the token is there, it was issued and you can load it.",
      "If the order says it is waiting for payment, check that you transferred the exact amount to the account number shown, before it expired. Transfers between banks can take a few minutes.",
      "If the order says it is delayed, the DisCo has not answered yet. We keep checking automatically and the token appears as soon as it is issued.",
      "If the DisCo cannot complete the purchase, the full amount is returned to your Zenerlink wallet. You can use it for your next purchase or withdraw it.",
      "Still stuck after an hour? Email support@zenerlink.ng with the meter number and the time you paid.",
    ],
    sections: [
      [
        "Why tokens are delayed",
        [
          "Tokens are issued by your DisCo, not by Zenerlink. When a DisCo’s system is busy or down, purchases queue until it recovers. This is more common late at night and at month end.",
          "Bank transfers can also be held by your bank for a few minutes. Your token is issued only after the money arrives.",
        ],
      ],
      [
        "You are never charged twice",
        [
          "Each order is sent to the DisCo once. Retrying the same order never creates a second purchase, and a failed purchase is always refunded in full.",
        ],
      ],
    ],
  },
  {
    path: "/guides/find-meter-number",
    title: "How to Find Your Prepaid Meter Number | Zenerlink",
    description:
      "Where to find your prepaid meter number: on the meter label, an old token receipt or SMS, or your DisCo account details.",
    heading: "How to find your prepaid meter number",
    intro:
      "Your meter number identifies your meter with your DisCo. It is usually 11 or 13 digits long, and you need it every time you buy a token.",
    sections: [
      [
        "Where to look",
        [
          "On the meter itself: the number is printed on the label or sticker on the front of the meter, often marked “Meter No.” or with a barcode.",
          "On an old token receipt or SMS: every token receipt shows the meter number it was bought for.",
          "In your DisCo records: your DisCo’s customer care or mobile app can tell you the meter number linked to your account.",
          "On your Zenerlink account: once you have bought for a meter, it is saved under My meters.",
        ],
      ],
      [
        "Meter number or account number?",
        [
          "Prepaid meters use the meter number. Postpaid customers pay with the account number on their bill instead.",
          "If the DisCo says the number was not found, check you chose the right DisCo and the right meter type, and that no digit is missing.",
        ],
      ],
      [
        "Using the keypad",
        [
          "Many meters can show their number on the display with a short keypad code, but the code differs by meter brand. Check the manual that came with the meter or ask your DisCo.",
        ],
      ],
    ],
  },
  {
    path: "/guides/load-token-prepaid-meter",
    title: "How to Load a Token on a Prepaid Meter | Zenerlink",
    description:
      "How to enter a 20-digit electricity token on your prepaid meter, and what to do if the meter rejects it or says it was already used.",
    heading: "How to load a token on your prepaid meter",
    intro:
      "Every prepaid electricity token is a 20-digit number. Loading it takes a few seconds on the meter keypad, or on the separate keypad unit some homes have.",
    steps: [
      "Make sure the meter or keypad unit is on and showing the normal screen.",
      "Type all 20 digits carefully, in order. Spaces and dashes on the receipt are only there to make it easier to read.",
      "Press Enter (on some meters the # key or the blue key).",
      "The meter shows “Accept” or “Success” and adds the units to your balance.",
    ],
    sections: [
      [
        "If the meter rejects the token",
        [
          "Check that the token was bought for this meter number. A token only works on the meter it was bought for.",
          "Re-type it slowly: one wrong digit makes the whole token invalid.",
          "If it says “Used”, the token has already been loaded, so check your balance.",
          "If it keeps rejecting a correct token, contact your DisCo’s customer care with the token and meter number. Some meters need a key-change token from the DisCo before new tokens work.",
        ],
      ],
      [
        "Keypad units",
        [
          "Some meters are mounted outside and come with an indoor keypad. If the keypad shows a connection error, move closer to the meter or change its batteries, then try again.",
        ],
      ],
    ],
  },
  {
    path: "/guides/buy-electricity-for-someone-else",
    title: "How to Buy Electricity for Someone Else in Nigeria | Zenerlink",
    description:
      "Recharge a family member’s or tenant’s prepaid meter from anywhere: use their meter number or Zenerlink tag, confirm the name, and send the token.",
    heading: "How to buy electricity for someone else",
    intro:
      "You can pay for a parent’s, tenant’s or friend’s electricity from anywhere in Nigeria. You only need their meter number and their DisCo.",
    steps: [
      "Choose their DisCo and enter their meter number. If they use Zenerlink, you can type their @username instead.",
      "Check the name we show for the meter before you pay.",
      "Pay by bank transfer or from your wallet.",
      "Send them the token: share it straight from the receipt, or they see it in their own Zenerlink account if you bought with their @username.",
    ],
    sections: [
      [
        "Asking someone to pay for you",
        [
          "If someone else will pay for your electricity, create a payment request on Zenerlink and share the link. When they pay, the token comes to you.",
        ],
      ],
      [
        "Save their meter",
        [
          "Save meters you buy for often, such as your parents’ house or a rental property, so the next purchase is one tap.",
        ],
      ],
    ],
  },
  {
    path: "/guides/electricity-tariff-bands",
    title: "Electricity Tariff Bands A to E in Nigeria Explained | Zenerlink",
    description:
      "What Nigeria’s electricity bands A, B, C, D and E mean, how many hours of supply each promises, and why your units per naira differ.",
    heading: "Electricity tariff bands A to E explained",
    intro:
      "Nigerian DisCos place every feeder in a band from A to E based on how many hours of supply it gets each day. Your band sets the price per kWh, which is why two people paying the same amount can get different units.",
    sections: [
      [
        "The five bands",
        [
          "Band A: at least 20 hours of supply a day. The highest tariff.",
          "Band B: at least 16 hours a day.",
          "Band C: at least 12 hours a day.",
          "Band D: at least 8 hours a day.",
          "Band E: at least 4 hours a day. The lowest tariff.",
          "The tariff for each band is set by the Nigerian Electricity Regulatory Commission (NERC) and changes from time to time. Your DisCo publishes the current rates.",
        ],
      ],
      [
        "How to find your band",
        [
          "Your band is shown on your DisCo bill or receipt, and your DisCo’s customer care can confirm it. Your token receipt shows how many units your payment bought at your band’s rate.",
        ],
      ],
      [
        "If you get less supply than your band promises",
        [
          "If your feeder regularly gets fewer hours than its band, you can complain to your DisCo, and escalate to NERC if it is not resolved.",
        ],
      ],
    ],
  },
];

export const guideByPath = (path: string) =>
  GUIDES.find((g) => g.path === path);
