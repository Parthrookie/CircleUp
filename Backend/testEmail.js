import "dotenv/config";
import sendEmail from "./utils/sendEmail.js";

const testEmail = async () => {
  try {
    await sendEmail({
      to: process.env.EMAIL_USER,
      subject: "CircleUp - Email Test",
      text: "Your CircleUp email service is working!",
      html: `
        <h2>Welcome to CircleUp!</h2>
        <p>Your email service is working successfully.</p>
      `,
    });

    console.log("Email test completed successfully.");
  } catch (error) {
    console.error("Email test failed:", error.message);
  }
};

testEmail();