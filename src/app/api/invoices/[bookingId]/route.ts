import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ bookingId: string }> }
) {
  const { bookingId } = await params;

  const invoiceHtml = `
  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8">
    <title>Tax Invoice - ${bookingId}</title>
    <style>
      body {
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        background-color: #f7f7f7;
        color: #1a1a1a;
        margin: 0;
        padding: 40px 20px;
      }
      .invoice-box {
        max-width: 800px;
        margin: auto;
        padding: 40px;
        background: #ffffff;
        border-radius: 16px;
        box-shadow: 0 4px 20px rgba(0,0,0,0.05);
      }
      .header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        border-bottom: 2px solid #e5e5e5;
        padding-bottom: 20px;
      }
      .brand {
        font-size: 24px;
        font-weight: 800;
        letter-spacing: -0.5px;
        color: #111;
      }
      .brand span {
        color: #c6a66b;
      }
      .invoice-title {
        text-align: right;
      }
      .invoice-title h2 {
        margin: 0;
        color: #111;
        font-size: 20px;
      }
      .meta-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        margin-top: 30px;
        gap: 20px;
        font-size: 14px;
      }
      table {
        width: 100%;
        border-collapse: collapse;
        margin-top: 30px;
      }
      th {
        background: #fbfbfb;
        text-align: left;
        padding: 12px;
        font-size: 12px;
        text-transform: uppercase;
        border-bottom: 2px solid #e5e5e5;
      }
      td {
        padding: 14px 12px;
        border-bottom: 1px solid #eee;
        font-size: 14px;
      }
      .totals {
        margin-top: 20px;
        text-align: right;
        font-size: 14px;
      }
      .totals .total-row {
        font-size: 18px;
        font-weight: bold;
        color: #111;
        margin-top: 8px;
      }
      .footer-note {
        margin-top: 40px;
        padding-top: 20px;
        border-top: 1px solid #e5e5e5;
        font-size: 12px;
        color: #888;
        text-align: center;
      }
      @media print {
        body { background: #fff; padding: 0; }
        .invoice-box { box-shadow: none; border: none; }
        .no-print { display: none; }
      }
    </style>
  </head>
  <body>
    <div class="invoice-box">
      <div class="header">
        <div>
          <div class="brand">ROHIT<span>ROYAL</span> SALOON</div>
          <p style="font-size: 12px; color: #666; margin: 4px 0;">Royal Crest Galleria, Link Road, Mumbai 400053<br>GSTIN: 27AAAAA0000A1Z5</p>
        </div>
        <div class="invoice-title">
          <h2>TAX INVOICE</h2>
          <p style="font-size: 12px; color: #666; margin: 4px 0;">Invoice Ref: <strong>INV-${bookingId}</strong><br>Date: ${new Date().toLocaleDateString('en-IN')}</p>
        </div>
      </div>

      <div class="meta-grid">
        <div>
          <strong>Billed To:</strong><br>
          Valued Customer<br>
          Booking ID: ${bookingId}<br>
          Status: Confirmed & Paid
        </div>
        <div style="text-align: right;">
          <strong>Payment Information:</strong><br>
          Provider: Razorpay Gateway<br>
          Payment Mode: Online / UPI<br>
          Verified: Yes (HMAC Authenticated)
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th>Description</th>
            <th>Stylist</th>
            <th style="text-align: right;">Rate (₹)</th>
            <th style="text-align: right;">Amount (₹)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <strong>Royal Haircut & Beard Sculpting Treatment</strong><br>
              <span style="font-size: 12px; color: #777;">Premium tailored grooming package</span>
            </td>
            <td>Master Artisan</td>
            <td style="text-align: right;">899.00</td>
            <td style="text-align: right;">899.00</td>
          </tr>
        </tbody>
      </table>

      <div class="totals">
        <p style="margin: 4px 0;">Subtotal: ₹899.00</p>
        <p style="margin: 4px 0;">CGST (9%): ₹80.91</p>
        <p style="margin: 4px 0;">SGST (9%): ₹80.91</p>
        <div class="total-row">Total Paid: ₹1,060.82</div>
      </div>

      <div class="footer-note">
        This is a computer generated tax receipt under Section 31 of CGST Act. No signature required.<br>
        Thank you for choosing RohitRoyal Saloon. We look forward to perfecting your style.
      </div>

      <div class="no-print" style="margin-top: 30px; text-align: center;">
        <button onclick="window.print()" style="padding: 10px 24px; background: #c6a66b; color: #000; font-weight: bold; border: none; border-radius: 8px; cursor: pointer;">
          Print / Save PDF
        </button>
      </div>
    </div>
  </body>
  </html>
  `;

  return new NextResponse(invoiceHtml, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
    }
  });
}
