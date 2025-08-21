const otpTamplate = require("./otpTamplate");
const sendEmail = require("./sendEmail");

async function sendVerificationCode(verificationCode, email) {
  try {
    const message = otpTamplate(verificationCode);
    await sendEmail({
      email,
      subject: "verification code",
      message
    });
    return { success: true, message: "verification code sent successfully" };
  } 
  catch (error) {
    console.error("Error sending verification code:", error);
    return { success: false, message: "verification code failed to send" };
  }
}

module.exports = sendVerificationCode;