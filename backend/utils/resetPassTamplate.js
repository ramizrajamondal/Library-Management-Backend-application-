function resetPassTamplate(url){
    return `<div style="font-family: Arial, sans-serif; padding: 20px; max-width: 600px; margin: auto;">
    <h2>Password Reset Request</h2>
    <p>You have requested to reset your password. Click the link below to proceed:</p>
    <p>
      <a href="${url}" 
      style="display: inline-block; padding: 10px 20px; color: #fff; background-color: 
   #007bff; text-decoration: none; border-radius: 5px;">
        Reset Password 
      </a>
      <p>${url}</p>
    </p>
    <p>If you did not request this, please ignore this email.</p>
    <p>Thanks,<br/>BookHub</p>
  </div>
`
}
module.exports = resetPassTamplate;