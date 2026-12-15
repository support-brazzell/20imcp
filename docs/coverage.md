# 20i API Coverage

Source: [20i Reseller API documentation](https://my.20i.com/reseller/apiDoc) (sign-in required), reviewed December 9, 2026.

Each checkbox represents an operation in the 20i documentation. Check an item only when the MCP server implements and verifies it. Unchecked items may be unimplemented, intentionally excluded, or awaiting verification; their presence does not imply approval to expose or execute write operations. Coverage is partial and does not imply that every documented operation is implemented.

## Account & Settings

- [x] Retrieve Account Balance
- [x] Update Reseller Settings
- [x] Retrieve Known Service Change Requests

## Order & Renew Services

- [ ] Order a Cloud Server by Product Spec
- [ ] Register a Domain Name
- [ ] Order a Mailbox Quota Add-on
- [ ] Order an MSSQL Database
- [ ] Order a Premium Mailbox
- [ ] Order an SSL Certificate
- [ ] Order a VPS
- [ ] Order Website Turbo Credits
- [ ] Renew a Domain Name
- [ ] Renew an MSSQL Database
- [ ] Retrieve the Price to Renew an MSSQL Database
- [ ] Renew a Premium Mailbox
- [ ] Renew an SSL Certificate
- [ ] Retrieve the Price to Renew an SSL Certificate
- [ ] Renew a VPS

## Hosting Packages

- [ ] Activate/Deactivate Domain
- [ ] Activate/Deactivate Package
- [x] Retrieve Bandwidth Statistics
- [ ] Clear Pending Install
- [x] Retrieve Contacts for a Domain Name
- [ ] Set Domain Contacts
- [ ] Request a Disk Usage Report
- [x] Retrieve Document Roots
- [x] Retrieve Domain Information
- [x] Retrieve the Maximum Renewal Period for a Domain
- [x] Retrieve Names for a Package
- [ ] Add or Remove Names from a Package
- [x] Check if a Hostname Is a Domain or Subdomain
- [ ] Add Names to a Package
- [ ] Add a Subdomain
- [x] List Subdomains
- [ ] Update Document Roots
- [x] Retrieve the Premium Renewal Price for a Domain
- [ ] Retrieve Domain Privacy Settings — documented endpoint returned HTTP 404: `No route handler for /privacy on Domain` during live testing.
- [ ] Update Domain Privacy Settings
- [ ] Enable or Disable Domain Privacy
- [x] Retrieve Registrar Transfer Status
- [x] Retrieve WHOIS Disclosure Information for a Domain
- [ ] Update WHOIS Disclosure Settings for a Domain
- [x] Retrieve the Home Directory
- [ ] Retrieve Limits for a Domain — documented endpoint returned HTTP 404: `No route handler for /limits on Domain` during live testing.
- [x] Retrieve Limits for a Package
- [x] Retrieve Effective Website Limits
- [x] List Packages
- [x] Retrieve Logs for a Package
- [x] Retrieve Maintenance Mode Settings
- [ ] Set Maintenance Mode Settings
- [x] Retrieve Information About a Package
- [x] Retrieve Website Information for a Package
- [x] Retrieve Website Summary for a Package
- [x] Add a Hosting Package
- [ ] Add a Hosting Package Allowance
- [ ] Update Hosting Package Allowances
- [ ] Retrieve or Update Default Pages for a Package Type (retrieve implemented; update not implemented)
- [x] Retrieve Package Totals by Platform
- [ ] Delete Multiple Packages
- [ ] Delete Packages
- [x] Retrieve Package Type Limits
- [x] List Package Types
- [ ] Create a Package Type
- [ ] Update or Delete Package Types
- [ ] Update/Delete a Package
- [x] Check for a Pending Clone
- [x] Check for a Pending Package Split
- [x] Retrieve Cloud Server Profile ID
- [x] Retrieve Upstream Domain Expiry Date
- [x] Retrieve Session Limits for a Domain
- [x] Retrieve Session Limits for a Package
- [x] Retrieve Scheduled Tasks
- [ ] Create/Update/Delete a Scheduled Task
- [x] Retrieve Sitemap Jobs for Multiple Packages
- [x] Retrieve the Latest Sitemap Job
- [ ] Initiate a Sitemap Job
- [ ] Split Domains Out into Their Own Packages
- [ ] Cancel a Domain Transfer
- [ ] Change the IPS Tag for a .uk Domain
- [ ] Retrieve EPP Code (may rotate the code at the registry; not read-only)
- [x] Retrieve Transfer Information
- [ ] Amend Domain Lock Status
- [x] Retrieve Domain Lock Status
- [ ] Modify an Incoming Transfer
- [ ] Resend Registrant Verification Email
- [x] Retrieve Pending Transfer Status
- [x] Retrieve a Disk Usage Report
- [x] Retrieve Monthly Bandwidth and Disk Usage
- [x] Retrieve WHOIS Information
- [ ] Recycle Application Pool
- [x] Retrieve Application Pool Configuration
- [ ] Update Application Pool Configuration

## StackCP Users

- [x] Retrieve the Password Reset Email Template
- [x] Set the Password Reset Email Template
- [x] List StackCP Users for a Domain
- [x] List StackCP Users for a Package
- [x] Send a Password Reset Email
- [x] Retrieve a StackCP User
- [x] Retrieve FTP Locks for a StackCP User
- [x] Retrieve Grants for a StackCP User
- [ ] Retrieve a StackCP User Package Allowance
- [x] Add a Package to a StackCP User Package Allowance
- [ ] Set the Packages on a StackCP User Package Allowance
- [x] List StackCP Tickets
- [x] Retrieve StackCP Ticket Configuration
- [x] Retrieve a StackCP Ticket
- [x] Reply to a StackCP Ticket
- [x] Check if a StackCP User Exists
- [x] Retrieve StackCP User Configuration
- [ ] Create or Update StackCP Users
- [x] Send a Welcome Email

## Domain Names

- [ ] Transfer a Domain Name
- [x] List Domain Registration Periods
- [x] List Premium TLD Types
- [x] Search for Domain Names
- [x] Retrieve Domain Verification Status
- [x] List Domain Names
- [x] Retrieve Your Nominet Brand
- [ ] Set Your Nominet Brand

## DNS & Nameservers

- [x] Check Maximum Number of Nameservers for a Domain
- [x] Update Nameservers for a Domain Name
- [x] Retrieve Nameservers for a Domain
- [x] Add Google Apps DNS
- [x] Retrieve Google Apps DNS
- [x] Add Google Apps Mail DNS
- [x] Retrieve Google Apps Mail DNS
- [x] Add Office 365 DNS
- [x] Retrieve Office 365 DNS
- [x] Retrieve Default DNS for a Package
- [x] Retrieve Default DNS for a Domain
- [x] Retrieve DNS for a Domain Name
- [x] Update DNS for a Domain Name
- [x] Retrieve DNSSEC Status
- [ ] Set DNSSEC Status — excluded from registration until 20i clarifies how the desired state is selected.
- [x] List Virtual Nameserver Services
- [x] Retrieve Virtual Nameserver Details
- [x] Set the Virtual Nameserver Domain

## Email & Mailboxes

- [ ] Retrieve Autoresponder Configuration
- [ ] Retrieve DKIM Signatures
- [ ] Create, Update or Delete a DKIM Signature
- [ ] Retrieve DMARC Records
- [ ] Create, Update or Delete a DMARC Record
- [ ] Retrieve Blacklist Configuration
- [ ] Retrieve Email Spam Score Thresholds
- [ ] Retrieve Email Domain Alias Configuration
- [ ] Retrieve All Email Forwarders for a Domain
- [ ] Retrieve Email Forwarders for a Package
- [ ] Retrieve Mailbox Folder Statistics
- [ ] Retrieve Whitelist Configuration
- [ ] Retrieve Mailbox Forwarder Configuration
- [ ] List Mailbox Quota Add-ons
- [ ] List Premium Mailboxes
- [ ] Retrieve a Mailbox Quota Add-on
- [ ] Retrieve Current Mailbox Configuration
- [ ] Retrieve Email Configuration for a Domain Name
- [ ] Add, Update or Delete Mailboxes, Forwarders & Autoresponders
- [ ] Retrieve a Premium Mailbox

## SSL/TLS Certificates

- [ ] Resend SSL Approval Email
- [x] Add a Free SSL Certificate
- [x] Retrieve Installed SSL Certificates
- [ ] Remove an SSL Certificate
- [x] Retrieve Force HTTPS Status
- [ ] Force HTTPS for a Site
- [ ] Install an External SSL Certificate

## WordPress

- [x] Amend/Remove a WordPress Plugin
- [x] Retrieve Installed WordPress Plugins
- [ ] Clone a WordPress Site to or from Staging
- [ ] Check WordPress Staging Status
- [x] Retrieve WordPress Administrator Users
- [ ] List WordPress Blueprints
- [ ] Toggle a WordPress Blueprint
- [ ] Retrieve WordPress Checksum Report
- [ ] Fix WordPress Checksum Issues
- [ ] Check WordPress Database
- [ ] Install StackCache on a Package
- [ ] Check WordPress Installation Status
- [ ] Retrieve WordPress Roles
- [ ] Run a WordPress Search and Replace
- [ ] Retrieve WordPress Site Settings
- [ ] Update WordPress Settings
- [ ] Remove a Staging Clone
- [ ] Retrieve Installed WordPress Themes
- [ ] Amend/Remove a WordPress Theme
- [ ] Update WordPress Version
- [ ] Create/Update a WordPress User
- [ ] Retrieve WordPress Users
- [ ] Retrieve Current WordPress Version

## CDN

- [x] List CDN Features
- [x] Retrieve a CDN Feature
- [ ] Purge CDN Cache for Multiple Packages
- [x] Add a CDN Feature
- [x] Add Multiple CDN Features
- [ ] Retrieve CDN Cache Report
- [ ] Delete a CDN Security Header
- [ ] Delete All CDN Security Headers
- [ ] List CDN Feature Groups
- [ ] CDN Get Features
- [ ] Retrieve CDN Security Headers
- [ ] Enable, Disable or Purge the CDN
- [ ] Purge CDN Cache
- [ ] Retrieve CDN Statistics
- [ ] Retrieve CDN Cache Hit Statistics
- [ ] Retrieve CDN Traffic Distribution Statistics
- [ ] Update CDN Security Headers

## Security & Access

- [x] Retrieve Blocked Countries
- [x] Set Blocked Countries
- [x] Retrieve Blocked IP Addresses
- [x] Set Blocked IP Addresses
- [ ] Set Hotlinking Configuration
- [ ] Retrieve Hotlinking Configuration
- [ ] Set Blocked Countries for Multiple Packages
- [ ] Retrieve File Permission Recommendations
- [ ] Set File Permission Recommendations
- [ ] Create/Update an FTP User
- [ ] Retrieve FTP Users
- [ ] Set Blocked IP Addresses for Multiple Packages
- [ ] Retrieve the Latest Malware Report
- [ ] Retrieve Malware Scan Reports for Multiple Packages
- [ ] Retrieve Malware Scan Report
- [ ] Set Malware Scan Status
- [ ] Retrieve Password Protected Directories
- [ ] Set Password Protected Directories
- [ ] Retrieve Detected Software
- [ ] Retrieve Detected Software Vulnerabilities
- [ ] Retrieve SSH IP Addresses for a Package
- [ ] Add/Update SSH IP Address
- [ ] Retrieve SSH Keys for a Package
- [ ] Add/Update SSH Keys

## Applications

- [x] List Installed Applications
- [x] Add, Remove, or Update an Application
- [x] Retrieve Installed Applications by Type Code
- [ ] Delete an Easy Builder Instance
- [ ] Install an Easy Builder Instance
- [ ] Set the Easy Builder Theme
- [x] List Easy Builder Themes
- [x] List Easy Builder Instances
- [x] List Available One-Click Applications
- [ ] Install a One-Click Application
- [x] Retrieve a Pending One-Click Install
- [ ] Reinstall Software

## Databases

- [x] Assign an MSSQL Database to a Package
- [x] Retrieve a Database
- [x] Retrieve a Database User
- [x] List MSSQL Databases
- [x] Retrieve MSSQL Databases for a Package
- [x] Create an MSSQL Database
- [x] Remove an MSSQL Database
- [x] Retrieve MySQL Databases
- [x] Create a MySQL Database
- [x] Remove a MySQL Database
- [ ] Update a MySQL User's Password
- [x] Retrieve an MSSQL Database

## PHP Configuration

- [x] Retrieve Available PHP Versions
- [x] Retrieve Custom PHP Directives
- [x] Retrieve Allowed PHP Configuration
- [ ] Update Custom PHP Directives
- [x] Retrieve PHP Runtime Configuration
- [x] Set PHP Runtime Configuration
- [x] Retrieve the PHP Version
- [ ] Set the PHP Version

## Redirects & Caching

- [x] Retrieve Directory Index Files
- [x] Set Directory Index Configuration
- [x] Retrieve Directory Indexing State
- [ ] Set Directory Indexing Configuration
- [x] Retrieve Redirects for a Site
- [ ] Create/Update a Web Redirect
- [x] Retrieve StackCache Settings
- [ ] Set StackCache Settings

## Cloud Servers

- [ ] Activate/Deactivate Cloud Server
- [ ] Add a Package to a Cloud Server
- [ ] Cancel a Timeline Storage Upgrade
- [ ] Set a Cloud Server's Optimisation Profile
- [ ] Reset a Cloud Server's Optimisation Profile
- [ ] Delete Packages from a Cloud Server
- [x] Retrieve a Cloud Server
- [ ] Retrieve Package Creation Limits for a Cloud Server
- [x] List Cloud Servers
- [x] List Cloud Server Providers
- [ ] List Cloud Server Specs and Zones for a Provider
- [x] Retrieve a Cloud Server's Name
- [ ] Set a Cloud Server's Name
- [ ] Order a Cloud Server
- [ ] Renew a Cloud Server
- [ ] Retrieve Cloud Server Product Specifications
- [ ] Retrieve the Price of a Timeline Storage Upgrade
- [ ] Upgrade Cloud Server Timeline Storage
- [ ] Upgrade a Cloud Server
- [ ] Retrieve the Price of a Cloud Server Upgrade

## VPS

- [ ] Activate/Deactivate VPS
- [x] Retrieve a VPS Add-on
- [x] List VPS Backups
- [ ] Update VPS Backup Settings
- [ ] Cancel a VPS
- [ ] Set the Root Password for a VPS
- [x] Retrieve cPanel Information
- [x] List VPS Disks
- [ ] Update Reverse DNS
- [x] Retrieve Reverse DNS Configuration
- [x] Retrieve VPS Information
- [ ] Add an IPv6 Address
- [ ] Retrieve Feature Limits for a Service
- [ ] Set the VPS Name
- [x] Retrieve the VPS Name
- [x] Retrieve Available Operating Systems
- [ ] Reboot a VPS
- [ ] Rebuild a VPS
- [ ] Shut Down a VPS
- [ ] Start a VPS
- [x] Retrieve VNC Information
- [ ] Lock VNC
- [ ] Unlock VNC
- [ ] List VPS Services

## Website Turbo

- [x] Assign a Package to Website Turbo
- [x] Retrieve a Website Turbo Service
- [x] List Website Turbo Services
- [ ] Unassign a Package from Website Turbo

## Timeline Backups

- [x] List Database Timeline Storage Items
- [x] List Database Snapshot Jobs
- [x] List All Timeline Storage Items for a Package
- [x] List Mailbox Snapshot Jobs
- [x] Retrieve Timeline Storage site item
- [x] Retrieve Your Timeline Storage Service
- [x] List Timeline Storage Services
- [x] List Web Snapshot Jobs
- [x] List Mailbox Timeline Storage Items
- [ ] Restore a Database Snapshot
- [ ] Restore a Mailbox Snapshot
- [ ] Restore a Web Snapshot
- [ ] Take a Database Snapshot
- [ ] Take a Mailbox Snapshot
- [ ] Take a Web Snapshot
- [x] List Web Timeline Storage Items

## Integration notes

- Mutating tools, including the StackCP password-reset action that uses HTTP GET, are excluded from registration by default. Set `TWENTYI_READ_ONLY=false` to register write tools.
- Account, Hosting Packages, StackCP, DNS, SSL, WordPress, CDN, Security & Access, Applications, Databases, PHP Configuration, Redirects & Caching, Cloud Servers, VPS, Website Turbo, and Timeline Backups have the partial implementations checked above; unchecked operations in those sections remain unimplemented or unverified.
- The StackCP user package allowance retrieval tool was intentionally removed and remains excluded. Domain privacy and domain limits remain excluded because the documented endpoints returned HTTP 404. Operations with unverified request schemas or effects, including ambiguous routes and unsupported operations, remain unchecked rather than being inferred.
