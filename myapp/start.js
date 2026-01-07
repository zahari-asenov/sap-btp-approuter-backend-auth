const express = require('express');
const xsenv = require('@sap/xsenv');
const xssec = require('@sap/xssec');
const passport = require('passport');

const app = express();

// Configure XSUAA service
const services = xsenv.readServices();
const uaaService = services['myapp authentication'] || services['myapp-authentication'] || services['xsuaa'];

if (!uaaService) {
  console.error('XSUAA service not found!');
  process.exit(1);
}

// Create XSUAA service instance
const xsuaaService = new xssec.XsuaaService(uaaService.credentials || uaaService);

// Configure passport with XSUAA strategy
passport.use('JWT', new xssec.XssecPassportStrategy(xsuaaService));

app.use(passport.initialize());
app.use(passport.authenticate('JWT', { session: false }));

// Protected route
app.get('/', function (req, res) {
  const securityContext = req.securityContext || req.user;
  
  if (securityContext) {
    // Get user info from token payload
    const token = securityContext.token || securityContext;
    const userName = token.payload?.given_name || token.payload?.user_name || token.payload?.email || 'User';
    res.send(`Hello ${userName}! You are authenticated.`);
  } else {
    res.status(401).send('Unauthorized');
  }
});

const port = process.env.PORT || 3000;
app.listen(port, function () {
  console.log('myapp listening on port ' + port);
});