# Icons

These SVG files are official AWS Architecture Icons (release 01/30/2026), taken unmodified from the npm package
[`aws-icons`](https://www.npmjs.com/package/aws-icons) 3.3.0 (MIT, by Mohammad Abu Mattar), which is built from
https://aws.amazon.com/architecture/icons/. AWS provides these icons for drawing architecture diagrams; Amazon Web
Services, the AWS logo and the service names are trademarks of Amazon.com, Inc. or its affiliates. This game is a
study aid and is not affiliated with or endorsed by AWS.

`js/aws-icons.js` inlines the same drawings so they can be placed inside the board's SVG. The only change there is
that the "Users" glyph uses the current text colour, so it stays visible in dark mode, and that RDS Proxy (which has
only a resource icon) is drawn in white on the Database category background, like the service icons.
