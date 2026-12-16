# 20i API Coverage

Source: [20i Reseller API documentation](https://my.20i.com/reseller/apiDoc) (sign-in required), reviewed December 9, 2026.

Each checkbox represents an operation in the 20i documentation. Check an item only when the MCP server implements and verifies it. Unchecked items may be unimplemented, intentionally excluded, or awaiting verification; their presence does not imply approval to expose or execute write operations. Coverage is partial and does not imply that every documented operation is implemented.

## Account & Settings

- [x] Retrieve Account Balance
- [x] Update Reseller Settings
- [x] Retrieve Known Service Change Requests

## Order & Renew Services

- [x] Order a Cloud Server by Product Spec
- [x] Register a Domain Name
- [x] Order a Mailbox Quota Add-on
- [x] Order an MSSQL Database
- [x] Order a Premium Mailbox
- [x] Order an SSL Certificate
- [x] Order a VPS
- [x] Order Website Turbo Credits
- [x] Renew a Domain Name
- [x] Renew an MSSQL Database
- [x] Retrieve the Price to Renew an MSSQL Database
- [x] Renew a Premium Mailbox
- [x] Renew an SSL Certificate
- [x] Retrieve the Price to Renew an SSL Certificate
- [x] Renew a VPS

## Hosting Packages

- [x] Activate/Deactivate Domain
- [x] Activate/Deactivate Package
- [x] Retrieve Bandwidth Statistics
- [x] Clear Pending Install
- [x] Retrieve Contacts for a Domain Name
- [x] Set Domain Contacts
- [x] Request a Disk Usage Report
- [x] Retrieve Document Roots
- [x] Retrieve Domain Information
- [x] Retrieve the Maximum Renewal Period for a Domain
- [x] Retrieve Names for a Package
- [x] Add or Remove Names from a Package
- [x] Check if a Hostname Is a Domain or Subdomain
- [x] Add Names to a Package
- [x] Add a Subdomain
- [x] List Subdomains
- [x] Update Document Roots
- [x] Retrieve the Premium Renewal Price for a Domain
- [ ] Retrieve Domain Privacy Settings — documented endpoint returned HTTP 404; tracked in [#2](https://github.com/support-brazzell/20imcp/issues/2).
- [ ] Update Domain Privacy Settings — route and mutation contract need confirmation; tracked in [#2](https://github.com/support-brazzell/20imcp/issues/2).
- [ ] Enable or Disable Domain Privacy — route and mutation contract need confirmation; tracked in [#2](https://github.com/support-brazzell/20imcp/issues/2).
- [x] Retrieve Registrar Transfer Status
- [x] Retrieve WHOIS Disclosure Information for a Domain
- [x] Update WHOIS Disclosure Settings for a Domain
- [x] Retrieve the Home Directory
- [ ] Retrieve Limits for a Domain — documented endpoint returned HTTP 404; tracked in [#2](https://github.com/support-brazzell/20imcp/issues/2).
- [x] Retrieve Limits for a Package
- [x] Retrieve Effective Website Limits
- [x] List Packages
- [x] Retrieve Logs for a Package
- [x] Retrieve Maintenance Mode Settings
- [ ] Set Maintenance Mode Settings — request body is not documented (the request example posts an empty body).
- [x] Retrieve Information About a Package
- [x] Retrieve Website Information for a Package
- [x] Retrieve Website Summary for a Package
- [x] Add a Hosting Package
- [x] Add a Hosting Package Allowance
- [x] Update Hosting Package Allowances
- [x] Retrieve or Update Default Pages for a Package Type
- [x] Retrieve Package Totals by Platform
- [ ] Delete Multiple Packages — request body is not documented (the request example posts an empty body).
- [x] Delete Packages
- [x] Retrieve Package Type Limits
- [x] List Package Types
- [x] Create a Package Type
- [x] Update or Delete Package Types
- [x] Update/Delete a Package
- [x] Check for a Pending Clone
- [x] Check for a Pending Package Split
- [x] Retrieve Cloud Server Profile ID
- [x] Retrieve Upstream Domain Expiry Date
- [x] Retrieve Session Limits for a Domain
- [x] Retrieve Session Limits for a Package
- [x] Retrieve Scheduled Tasks
- [x] Create/Update/Delete a Scheduled Task
- [x] Retrieve Sitemap Jobs for Multiple Packages
- [x] Retrieve the Latest Sitemap Job
- [x] Initiate a Sitemap Job
- [x] Split Domains Out into Their Own Packages
- [x] Cancel a Domain Transfer
- [x] Change the IPS Tag for a .uk Domain
- [x] Retrieve EPP Code (may rotate the code at the registry; not read-only)
- [x] Retrieve Transfer Information
- [x] Amend Domain Lock Status
- [x] Retrieve Domain Lock Status
- [x] Modify an Incoming Transfer
- [x] Resend Registrant Verification Email
- [x] Retrieve Pending Transfer Status
- [x] Retrieve a Disk Usage Report
- [x] Retrieve Monthly Bandwidth and Disk Usage
- [x] Retrieve WHOIS Information
- [x] Recycle Application Pool
- [x] Retrieve Application Pool Configuration
- [x] Update Application Pool Configuration

## StackCP Users

- [x] Retrieve the Password Reset Email Template
- [x] Set the Password Reset Email Template
- [x] List StackCP Users for a Domain
- [x] List StackCP Users for a Package
- [x] Send a Password Reset Email
- [x] Retrieve a StackCP User
- [x] Retrieve FTP Locks for a StackCP User
- [x] Retrieve Grants for a StackCP User
- [ ] Retrieve a StackCP User Package Allowance — intentionally excluded: the operation was removed earlier and tests/integration.test.ts asserts its absence from the registry.
- [x] Add a Package to a StackCP User Package Allowance
- [ ] Set the Packages on a StackCP User Package Allowance — request body is not documented (the request example posts an empty body), so the package list parameter is unknown.
- [x] List StackCP Tickets
- [x] Retrieve StackCP Ticket Configuration
- [x] Retrieve a StackCP Ticket
- [x] Reply to a StackCP Ticket
- [x] Check if a StackCP User Exists
- [x] Retrieve StackCP User Configuration
- [x] Create or Update StackCP Users
- [x] Send a Welcome Email

## Domain Names

- [x] Transfer a Domain Name
- [x] List Domain Registration Periods
- [x] List Premium TLD Types
- [x] Search for Domain Names
- [x] Retrieve Domain Verification Status
- [x] List Domain Names
- [x] Retrieve Your Nominet Brand
- [x] Set Your Nominet Brand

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

- [x] Retrieve Autoresponder Configuration
- [x] Retrieve DKIM Signatures
- [x] Create, Update or Delete a DKIM Signature
- [x] Retrieve DMARC Records
- [x] Create, Update or Delete a DMARC Record
- [x] Retrieve Blacklist Configuration
- [x] Retrieve Email Spam Score Thresholds
- [x] Retrieve Email Domain Alias Configuration
- [x] Retrieve All Email Forwarders for a Domain
- [x] Retrieve Email Forwarders for a Package
- [x] Retrieve Mailbox Folder Statistics
- [x] Retrieve Whitelist Configuration
- [x] Retrieve Mailbox Forwarder Configuration
- [x] List Mailbox Quota Add-ons
- [x] List Premium Mailboxes
- [x] Retrieve a Mailbox Quota Add-on
- [x] Retrieve Current Mailbox Configuration
- [x] Retrieve Email Configuration for a Domain Name
- [x] Add, Update or Delete Mailboxes, Forwarders & Autoresponders
- [x] Retrieve a Premium Mailbox

## SSL/TLS Certificates

- [x] Resend SSL Approval Email
- [x] Add a Free SSL Certificate
- [x] Retrieve Installed SSL Certificates
- [x] Remove an SSL Certificate
- [x] Retrieve Force HTTPS Status
- [x] Force HTTPS for a Site
- [x] Install an External SSL Certificate

## WordPress

- [x] Amend/Remove a WordPress Plugin
- [x] Retrieve Installed WordPress Plugins
- [x] Clone a WordPress Site to or from Staging
- [x] Check WordPress Staging Status
- [x] Retrieve WordPress Administrator Users
- [x] List WordPress Blueprints
- [ ] Toggle a WordPress Blueprint — request body is not documented (the request example posts an empty body), so the package and desired state cannot be selected.
- [x] Retrieve WordPress Checksum Report
- [x] Fix WordPress Checksum Issues
- [x] Check WordPress Database
- [x] Install StackCache on a Package
- [x] Check WordPress Installation Status
- [x] Retrieve WordPress Roles
- [x] Run a WordPress Search and Replace
- [x] Retrieve WordPress Site Settings
- [x] Update WordPress Settings
- [x] Remove a Staging Clone
- [x] Retrieve Installed WordPress Themes
- [x] Amend/Remove a WordPress Theme
- [x] Update WordPress Version
- [x] Create/Update a WordPress User
- [x] Retrieve WordPress Users
- [x] Retrieve Current WordPress Version

## CDN

- [x] List CDN Features
- [x] Retrieve a CDN Feature
- [ ] Purge CDN Cache for Multiple Packages — request body is not documented (the request example posts an empty body).
- [x] Add a CDN Feature
- [x] Add Multiple CDN Features
- [x] Retrieve CDN Cache Report
- [x] Delete a CDN Security Header
- [x] Delete All CDN Security Headers
- [x] List CDN Feature Groups
- [x] CDN Get Features
- [x] Retrieve CDN Security Headers
- [x] Enable, Disable or Purge the CDN
- [x] Purge CDN Cache
- [x] Retrieve CDN Statistics
- [x] Retrieve CDN Cache Hit Statistics
- [x] Retrieve CDN Traffic Distribution Statistics
- [ ] Update CDN Security Headers — request body is not documented (the request example posts an empty body).

## Security & Access

- [x] Retrieve Blocked Countries
- [x] Set Blocked Countries
- [x] Retrieve Blocked IP Addresses
- [x] Set Blocked IP Addresses
- [x] Set Hotlinking Configuration
- [x] Retrieve Hotlinking Configuration
- [ ] Set Blocked Countries for Multiple Packages — request body is not documented (the request example posts an empty body).
- [x] Retrieve File Permission Recommendations
- [x] Set File Permission Recommendations
- [x] Create/Update an FTP User
- [x] Retrieve FTP Users
- [ ] Set Blocked IP Addresses for Multiple Packages — request body is not documented (the request example posts an empty body).
- [x] Retrieve the Latest Malware Report
- [ ] Retrieve Malware Scan Reports for Multiple Packages — request body is not documented (the request example posts an empty body).
- [x] Retrieve Malware Scan Report
- [x] Set Malware Scan Status
- [x] Retrieve Password Protected Directories
- [x] Set Password Protected Directories
- [x] Retrieve Detected Software
- [x] Retrieve Detected Software Vulnerabilities
- [x] Retrieve SSH IP Addresses for a Package
- [x] Add/Update SSH IP Address
- [x] Retrieve SSH Keys for a Package
- [x] Add/Update SSH Keys

## Applications

- [x] List Installed Applications
- [x] Add, Remove, or Update an Application
- [x] Retrieve Installed Applications by Type Code
- [x] Delete an Easy Builder Instance
- [x] Install an Easy Builder Instance
- [x] Set the Easy Builder Theme
- [x] List Easy Builder Themes
- [x] List Easy Builder Instances
- [x] List Available One-Click Applications
- [x] Install a One-Click Application
- [x] Retrieve a Pending One-Click Install
- [x] Reinstall Software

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
- [x] Update a MySQL User's Password
- [x] Retrieve an MSSQL Database

## PHP Configuration

- [x] Retrieve Available PHP Versions
- [x] Retrieve Custom PHP Directives
- [x] Retrieve Allowed PHP Configuration
- [x] Update Custom PHP Directives
- [x] Retrieve PHP Runtime Configuration
- [x] Set PHP Runtime Configuration
- [x] Retrieve the PHP Version
- [x] Set the PHP Version

## Redirects & Caching

- [x] Retrieve Directory Index Files
- [x] Set Directory Index Configuration
- [x] Retrieve Directory Indexing State
- [x] Set Directory Indexing Configuration
- [x] Retrieve Redirects for a Site
- [x] Create/Update a Web Redirect
- [x] Retrieve StackCache Settings
- [x] Set StackCache Settings

## Cloud Servers

- [x] Activate/Deactivate Cloud Server
- [x] Add a Package to a Cloud Server
- [x] Cancel a Timeline Storage Upgrade
- [x] Set a Cloud Server's Optimisation Profile
- [x] Reset a Cloud Server's Optimisation Profile
- [x] Delete Packages from a Cloud Server
- [x] Retrieve a Cloud Server
- [x] Retrieve Package Creation Limits for a Cloud Server
- [x] List Cloud Servers
- [x] List Cloud Server Providers
- [x] List Cloud Server Specs and Zones for a Provider
- [x] Retrieve a Cloud Server's Name
- [x] Set a Cloud Server's Name
- [x] Order a Cloud Server
- [x] Renew a Cloud Server
- [x] Retrieve Cloud Server Product Specifications
- [x] Retrieve the Price of a Timeline Storage Upgrade
- [x] Upgrade Cloud Server Timeline Storage
- [x] Upgrade a Cloud Server
- [x] Retrieve the Price of a Cloud Server Upgrade

## VPS

- [x] Activate/Deactivate VPS
- [x] Retrieve a VPS Add-on
- [x] List VPS Backups
- [x] Update VPS Backup Settings
- [x] Cancel a VPS
- [x] Set the Root Password for a VPS
- [x] Retrieve cPanel Information
- [x] List VPS Disks
- [x] Update Reverse DNS
- [x] Retrieve Reverse DNS Configuration
- [x] Retrieve VPS Information
- [x] Add an IPv6 Address
- [x] Retrieve Feature Limits for a Service
- [x] Set the VPS Name
- [x] Retrieve the VPS Name
- [x] Retrieve Available Operating Systems
- [x] Reboot a VPS
- [x] Rebuild a VPS
- [x] Shut Down a VPS
- [x] Start a VPS
- [x] Retrieve VNC Information
- [x] Lock VNC
- [x] Unlock VNC
- [x] List VPS Services

## Website Turbo

- [x] Assign a Package to Website Turbo
- [x] Retrieve a Website Turbo Service
- [x] List Website Turbo Services
- [x] Unassign a Package from Website Turbo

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
- [x] Restore a Database Snapshot
- [x] Restore a Mailbox Snapshot
- [x] Restore a Web Snapshot
- [x] Take a Database Snapshot
- [x] Take a Mailbox Snapshot
- [x] Take a Web Snapshot
- [x] List Web Timeline Storage Items

## Integration notes

- Mutating tools, including the StackCP password-reset action that uses HTTP GET, are excluded from registration by default. Set `TWENTYI_READ_ONLY=false` to register write tools.
- Account, Hosting Packages, StackCP, DNS, SSL, WordPress, CDN, Security & Access, Applications, Databases, PHP Configuration, Redirects & Caching, Cloud Servers, VPS, Website Turbo, and Timeline Backups have the partial implementations checked above; unchecked operations in those sections remain unimplemented or unverified.
- The StackCP user package allowance retrieval tool was intentionally removed and remains excluded. Domain privacy and domain limits remain excluded because the documented endpoints returned HTTP 404. Operations with unverified request schemas or effects, including ambiguous routes and unsupported operations, remain unchecked rather than being inferred.
