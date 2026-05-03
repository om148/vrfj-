import nodemailer from "nodemailer";

// Using Ethereal Email (a fake SMTP service specifically for testing).
// To use a real email, you would swap these out with process.env.EMAIL_USER and process.env.EMAIL_PASS
// and set the host/port to Gmail/Outlook's SMTP settings.

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export const sendOrderConfirmationEmail = async (orderData) => {
  try {

    const mailOptions = {
      from: '"VRFJ Store" <noreply@vrfj.com>', 
      to: orderData.customerEmail, // Use actual customer email
      subject: `Order Confirmation - #${orderData._id}`, 
      html: `
        <div style="font-family: Arial, sans-serif; background-color: #f4f7fe; padding: 20px;">
          <div style="max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px; box-shadow: 0 4px 15px rgba(0,0,0,0.05);">
            <h2 style="color: #3b82f6; text-align: center;">Thank You For Your Order!</h2>
            <p>Hi ${orderData.customerName || 'Customer'},</p>
            <p>We've successfully received your order <strong>#${orderData._id}</strong>.</p>
            
            <h3 style="border-bottom: 2px solid #f1f5f9; padding-bottom: 10px;">Order Summary</h3>
            <table style="width: 100%; border-collapse: collapse;">
              <thead>
                <tr style="background: #f8fafc; text-align: left;">
                  <th style="padding: 10px;">Item</th>
                  <th style="padding: 10px;">Qty</th>
                  <th style="padding: 10px;">Price</th>
                </tr>
              </thead>
              <tbody>
                ${orderData.items.map(item => `
                  <tr>
                    <td style="padding: 10px; border-bottom: 1px solid #f1f5f9;">${item.name}</td>
                    <td style="padding: 10px; border-bottom: 1px solid #f1f5f9;">${item.quantity}</td>
                    <td style="padding: 10px; border-bottom: 1px solid #f1f5f9;">Rs. ${item.price}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
            
            <h3 style="text-align: right; color: #10b981; margin-top: 20px;">Total: Rs. ${orderData.totalAmount}</h3>
            
            <div style="background: #eff6ff; padding: 15px; border-radius: 8px; margin-top: 20px;">
              <p style="margin: 0; color: #1e40af;"><strong>Shipping To:</strong></p>
              <p style="margin: 5px 0 0 0; color: #3b82f6;">
                ${orderData.shippingAddress.address}, ${orderData.shippingAddress.city},<br/>
                ${orderData.shippingAddress.state} - ${orderData.shippingAddress.zipCode}
              </p>
            </div>
          </div>
        </div>
      `, 
    };

    let info = await transporter.sendMail(mailOptions);
    console.log("==========================================");
    console.log("Order Confirmation Email Sent! 🚀");
    console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
    console.log("==========================================");
    return info;
  } catch (error) {
    console.error("Error sending order confirmation email:", error);
  }
};

export const sendOrderStatusEmail = async (orderId, status, customerEmail) => {
  try {

    let statusMessage = "";
    let statusColor = "";
    if (status === "shipped") {
      statusMessage = "Your order has been shipped and is on its way!";
      statusColor = "#a855f7";
    } else if (status === "delivered") {
      statusMessage = "Your order has been successfully delivered. Enjoy!";
      statusColor = "#10b981";
    } else if (status === "cancelled") {
      statusMessage = "Your order has been cancelled.";
      statusColor = "#ef4444";
    }

    const mailOptions = {
      from: '"VRFJ Store" <noreply@vrfj.com>',
      to: customerEmail,
      subject: `Order Update: ${status.toUpperCase()} - #${orderId}`,
      html: `
        <div style="font-family: Arial, sans-serif; background-color: #f4f7fe; padding: 20px;">
          <div style="max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px; text-align: center;">
            <h2 style="color: ${statusColor};">Order Status Update</h2>
            <p style="font-size: 16px;">Order <strong>#${orderId}</strong> is now marked as <span style="font-weight: bold; color: ${statusColor};">${status.toUpperCase()}</span>.</p>
            <p style="font-size: 18px; margin: 20px 0;">${statusMessage}</p>
            <p style="color: #64748b;">Thank you for shopping with VRFJ!</p>
          </div>
        </div>
      `
    };

    let info = await transporter.sendMail(mailOptions);
    console.log("==========================================");
    console.log(`Order Status (${status}) Email Sent! 🚀`);
    console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
    console.log("==========================================");
    return info;
  } catch (error) {
    console.error("Error sending order status email:", error);
  }
};

export const sendContactReplyEmail = async (contactData, replyText) => {
  try {
    const mailOptions = {
      from: '"VRFJ Support" <noreply@vrfj.com>',
      to: contactData.email,
      subject: `Re: ${contactData.subject || 'Your Inquiry'} - VR Fashion Jewellery`,
      html: `
        <div style="font-family: Arial, sans-serif; background-color: #f8fafc; padding: 20px;">
          <div style="max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 12px; border: 1px solid #e2e8f0;">
            <h2 style="color: #0f172a; margin-bottom: 20px;">New Message from VRFJ Admin</h2>
            <p>Hi ${contactData.name},</p>
            <p>We have a response to your inquiry regarding "<strong>${contactData.subject || 'General Inquiry'}</strong>":</p>
            
            <div style="background: #f1f5f9; padding: 20px; border-radius: 8px; font-style: italic; color: #475569; margin: 20px 0;">
              "${replyText}"
            </div>
            
            <p>You can view your full conversation history on our <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/contact-us" style="color: #c9a050; text-decoration: none; font-weight: bold;">Contact Page</a>.</p>
            
            <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; font-size: 12px; color: #94a3b8; text-align: center;">
              This is an automated notification. Please do not reply directly to this email.
            </div>
          </div>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log(`Reply Email sent to ${contactData.email}! 🚀`);
  } catch (error) {
    console.error("Error sending contact reply email:", error);
  }
};

export const sendRegistrationAdminAlert = async (userData) => {
  try {
    const adminEmail = process.env.EMAIL_USER;
    const mailOptions = {
      from: '"VRFJ System" <noreply@vrfj.com>',
      to: adminEmail,
      subject: `New User Registration: ${userData.name}`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
          <h3>New Customer Signed Up!</h3>
          <p><strong>Name:</strong> ${userData.name}</p>
          <p><strong>Email:</strong> ${userData.email}</p>
          <p><strong>Phone:</strong> ${userData.phone || "N/A"}</p>
          <p><strong>Date:</strong> ${new Date().toLocaleString()}</p>
        </div>
      `
    };
    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error("Registration alert error:", error);
  }
};

export const sendGenericUserNotification = async (email, title, message) => {
  try {
    const mailOptions = {
      from: '"VRFJ Notifications" <noreply@vrfj.com>',
      to: email,
      subject: `${title} - VR Fashion Jewellery`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 30px; border: 1px solid #eee; border-radius: 10px;">
          <h2 style="color: #c9a050;">${title}</h2>
          <p>${message}</p>
          <p style="margin-top: 20px; font-size: 12px; color: #888;">Visit our website for more details.</p>
        </div>
      `
    };
    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error("Generic notification error:", error);
  }
};

export const sendOTPEmail = async (email, otp) => {
  try {
    const mailOptions = {
      from: '"VRFJ Security" <noreply@vrfj.com>',
      to: email,
      subject: `Your Verification Code - VR Fashion Jewellery`,
      html: `
        <div style="font-family: Arial, sans-serif; background-color: #f9fafb; padding: 40px; text-align: center;">
          <div style="max-width: 500px; margin: 0 auto; background: white; padding: 40px; border-radius: 16px; border: 1px solid #e5e7eb; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
            <h2 style="color: #111827; margin-bottom: 24px; font-size: 24px;">Verification Code</h2>
            <p style="color: #4b5563; font-size: 16px; margin-bottom: 32px;">Please use the following code to verify your identity. This code is valid for 10 minutes.</p>
            
            <div style="background: #f3f4f6; padding: 20px; border-radius: 12px; margin-bottom: 32px; letter-spacing: 8px; font-size: 32px; font-weight: 800; color: #c9a050;">
              ${otp}
            </div>
            
            <p style="color: #9ca3af; font-size: 14px; border-top: 1px solid #f3f4f6; pt: 24px; margin-top: 24px;">
              If you did not request this code, please ignore this email or contact support if you have concerns.
            </p>
          </div>
        </div>
      `
    };
    await transporter.sendMail(mailOptions);
    console.log(`OTP Email sent to ${email}! 🔐`);
  } catch (error) {
    console.error("Error sending OTP email:", error);
    throw new Error("Failed to send OTP email");
  }
};
