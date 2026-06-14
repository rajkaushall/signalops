# Auth Design

SignalOps uses JWT access tokens plus refresh-token rotation.

- Access tokens are short-lived and signed with `JWT_ACCESS_SECRET`.
- Refresh tokens are longer-lived and signed with `JWT_REFRESH_SECRET`.
- Only a bcrypt hash of the latest refresh token is stored on the user document.
- Refreshing a token rotates the refresh token, invalidating the old one.
- Logout clears the stored refresh-token hash.

Protected routes attach `req.user` after verifying the bearer access token.
