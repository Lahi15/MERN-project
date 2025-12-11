export const generateToken = (user, message, statusCode, res) => {
  const token = user.generateJsonWebToken();

  // Ensure we don't send the hashed password back in responses
  let safeUser = user;
  try {
    if (typeof user.toObject === "function") {
      safeUser = user.toObject();
    } else {
      // shallow clone
      safeUser = { ...user };
    }
    if (safeUser.password) delete safeUser.password;
  } catch (e) {
    safeUser = user;
  }

  res
    .status(statusCode)
    .cookie("token", token, {
      expires: new Date(
        Date.now() + process.env.COOKIE_EXPIRE * 24 * 60 * 60 * 1000
      ),
      httpOnly: true,
    })
    .json({
      success: true,
      message,
      user: safeUser,
      token,
    });
};

