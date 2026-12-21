# CLF Coach — Week 1 Exam (Days 1–7)

20 questions, CLF-C02 style. Pick the single best answer unless the question says **(Choose 2)**.

## Answer format
Write one line per question:

```
Q<n>: <letters>
```

Examples: `Q1: B` and, for a "(Choose 2)" question, `Q5: AE`. **"(Choose 2)" questions need exactly two letters**; there is no partial credit.

---

**Q1.** An online shop's traffic grows tenfold during a two-hour flash sale. Its AWS resources are added automatically during the sale and removed automatically when traffic returns to normal. Which characteristic of cloud computing does this describe?

- A. Resource pooling
- B. Rapid elasticity
- C. Broad network access
- D. Measured service

**Q2.** A development team wants to upload its application code and let the provider handle the servers, operating system patching, capacity provisioning and load balancing. The team wants to manage only its application and data. Which cloud service model fits best?

- A. Infrastructure as a Service (IaaS)
- B. Software as a Service (SaaS)
- C. Platform as a Service (PaaS)
- D. On-premises hosting

**Q3.** An attacker stole the password of a company's AWS root user through a phishing email but could not sign in. Which control most likely stopped the attacker?

- A. A CloudWatch billing alarm
- B. A zero-spend budget
- C. Multi-factor authentication (MFA) on the root user
- D. An IAM group for administrators

**Q4.** A company wants its web application to keep running if one data centre fails. It must stay within a single AWS Region and keep low network latency between the copies of the application. What should the company do?

- A. Run one larger Amazon EC2 instance in a single Availability Zone
- B. Deploy the application across multiple Availability Zones in the Region
- C. Deploy the application across multiple edge locations
- D. Deploy the application to a single Local Zone only

**Q5.** A learner wants to receive an email when the estimated AWS charges for the account exceed 5 USD, using an alarm. Which TWO AWS services work together to do this? **(Choose 2)**

- A. AWS CloudTrail
- B. Amazon CloudWatch
- C. Amazon S3
- D. Amazon Simple Notification Service (Amazon SNS)
- E. Amazon Inspector

**Q6.** Twenty developers need identical AWS permissions, and those permissions change often. What is the MOST efficient way to manage their permissions?

- A. Let the developers share the root user credentials
- B. Attach the same policy to each of the twenty IAM users individually
- C. Create one IAM user that all twenty developers share
- D. Create an IAM group, attach the policy to the group and add the developers to it

**Q7.** A startup does not want to make a large upfront purchase of servers. It prefers to pay each month based only on how much it actually consumes. Which advantage of cloud computing does this describe?

- A. Trade fixed expense for variable expense
- B. Benefit from massive economies of scale
- C. Go global in minutes
- D. Increase speed and agility

**Q8.** Before migrating, a company wants to estimate the monthly cost of a planned AWS architecture that it has not deployed yet. Which AWS tool should it use?

- A. AWS Cost Explorer
- B. AWS Budgets
- C. AWS Pricing Calculator
- D. AWS Trusted Advisor

**Q9.** A company is choosing the AWS Region for a new application. Which TWO factors should influence this choice? **(Choose 2)**

- A. The number of IAM users in the account
- B. Data residency and compliance requirements
- C. The AWS Support plan of the account
- D. Proximity to the application's customers, for lower latency
- E. The country where the root user signed up for the account

**Q10.** AWS serves many customers from the same physical hardware while keeping each customer's resources securely isolated. Which characteristic of cloud computing does this describe?

- A. On-demand self-service
- B. Measured service
- C. Rapid elasticity
- D. Resource pooling

**Q11.** A developer installed the AWS CLI on a laptop and must configure it to call AWS APIs. Which credentials should the developer configure?

- A. An access key ID and secret access key that belong to the developer's IAM user
- B. The root user's email address and password
- C. Access keys created for the root user
- D. An Amazon EC2 key pair

**Q12.** A bank keeps its customer database in its own data centre for regulatory reasons, and runs its web front end on AWS. The two environments are connected. Which deployment model is this?

- A. Public cloud
- B. Hybrid
- C. Private cloud
- D. Software as a Service (SaaS)

**Q13.** Which TWO are AWS best practices for the root user of an AWS account? **(Choose 2)**

- A. Rename the root user to hide it from attackers
- B. Use the root user only for the tasks that require it, and use an IAM identity for daily work
- C. Share the root credentials with team leads for emergencies
- D. Do not create access keys for the root user
- E. Sign in as the root user every day to check billing

**Q14.** A video website wants to deliver its images and videos to users around the world with lower latency by caching the content close to them. Which AWS service should it use?

- A. AWS Direct Connect
- B. Additional Availability Zones in one Region
- C. Amazon S3 Glacier
- D. Amazon CloudFront

**Q15.** An intern needs to read objects from one Amazon S3 bucket and nothing else. Which permissions should the administrator grant?

- A. A policy that allows only reading objects from that one bucket
- B. The AdministratorAccess managed policy, so the intern is never blocked
- C. The PowerUserAccess managed policy
- D. The root user credentials, protected by MFA

**Q16.** A user in Singapore enabled "Receive CloudWatch billing alerts" in Billing preferences. In the CloudWatch console with the Asia Pacific (Singapore) Region selected, the user cannot find the *Billing* metric to create an alarm. What should the user do?

- A. Upgrade to the AWS Business Support plan
- B. Switch the console to the US East (N. Virginia) Region, us-east-1, and create the alarm there
- C. Turn on AWS CloudTrail
- D. Wait 24 hours, after which billing metrics appear in every Region

**Q17.** Which TWO are among the six advantages of cloud computing described by AWS? **(Choose 2)**

- A. Stop guessing capacity
- B. Guarantee 100% uptime for every workload
- C. Go global in minutes
- D. Trade variable expense for fixed expense
- E. Remove all of the customer's security responsibilities

**Q18.** An administrator works on a locked-down laptop that cannot install software. The administrator needs to run AWS CLI commands quickly, using the identity already signed in to the AWS Management Console. What should the administrator use?

- A. The AWS CLI v2 installed locally
- B. The AWS SDK for Python (Boto3)
- C. AWS CloudShell
- D. The AWS Console Mobile Application

**Q19.** A learner wants an email as soon as the account incurs any charge at all, even one cent. Which AWS tool should the learner set up?

- A. AWS Cost Explorer
- B. AWS Pricing Calculator
- C. AWS Trusted Advisor
- D. AWS Budgets, using the zero-spend budget template

**Q20.** Which TWO tasks require signing in as the root user of a standalone AWS account? **(Choose 2)**

- A. Create an IAM user
- B. Close the AWS account
- C. Launch an Amazon EC2 instance
- D. Change account settings such as the root user email address
- E. Create a CloudWatch alarm
