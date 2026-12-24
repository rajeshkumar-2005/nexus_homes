HOW TO RUN  (internet on, Node.js 20.9 or newer)
1. Open this folder in VS Code (the folder that has package.json).
2. In the terminal:  npm install
3. Then:             npm run dev
4. Open:             http://localhost:3000/contact
                     http://localhost:3000/properties

BEFORE GOING LIVE
- app/site.config.ts : WhatsApp number, phone, email, address, social links
- app/properties/page.tsx : COMPANY_NAME and WHATSAPP at the top
- .env.local : NEXT_PUBLIC_ENQUIRY_ENDPOINT=your-api-url
  Without it the contact form does not send and tells the visitor so.
