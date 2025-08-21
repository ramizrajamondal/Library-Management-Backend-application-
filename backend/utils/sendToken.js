const sendToken = (user, res) => {
  const token = user.genAuthToken();
  res.status(201).cookie("token",token,{
    httpOnly: true,
  }).json({user, token});
  
} 

module.exports = sendToken;