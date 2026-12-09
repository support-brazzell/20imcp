# 20i API Coverage

Source: [20i Reseller API documentation](https://my.20i.com/reseller/apiDoc) (sign-in required), reviewed December 9, 2026.

Each checkbox represents an operation in the 20i documentation. Check an item when the MCP server implements and verifies it. Unchecked items are not yet covered; their presence does not imply approval to expose or execute write operations.

## Account & Settings

- [ ] Retrieve Account Balance
- [ ] Update Reseller Settings
- [ ] Retrieve Known Service Change Requests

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
- [ ] Retrieve Bandwidth Statistics
- [ ] Clear Pending Install
- [ ] Retrieve Contacts for a Domain Name
- [ ] Set Domain Contacts
- [ ] Request a Disk Usage Report
- [ ] Retrieve Document Roots
- [ ] Retrieve Domain Information
- [ ] Retrieve the Maximum Renewal Period for a Domain
- [ ] Retrieve Names for a Package
- [ ] Add or Remove Names from a Package
- [ ] Check if a Hostname Is a Domain or Subdomain
- [ ] Add Names to a Package
- [ ] Add a Subdomain
- [ ] List Subdomains
- [ ] Update Document Roots
- [ ] Retrieve the Premium Renewal Price for a Domain
- [ ] Retrieve Domain Privacy Settings
- [ ] Update Domain Privacy Settings
- [ ] Enable or Disable Domain Privacy
- [ ] Retrieve Registrar Transfer Status
- [ ] Retrieve WHOIS Disclosure Information for a Domain
- [ ] Update WHOIS Disclosure Settings for a Domain
- [ ] Retrieve the Home Directory
- [ ] Retrieve Limits for a Domain
- [ ] Retrieve Limits for a Package
- [ ] Retrieve Effective Website Limits
- [ ] List Packages
- [ ] Retrieve Logs for a Package
- [ ] Retrieve Maintenance Mode Settings
- [ ] Set Maintenance Mode Settings
- [ ] Retrieve Information About a Package
- [ ] Retrieve Website Information for a Package
- [ ] Retrieve Website Summary for a Package
- [ ] Add a Hosting Package
- [ ] Add a Hosting Package Allowance
- [ ] Update Hosting Package Allowances
- [ ] Retrieve or Update Default Pages for a Package Type
- [ ] Retrieve Package Totals by Platform
- [ ] Delete Multiple Packages
- [ ] Delete Packages
- [ ] Retrieve Package Type Limits
- [ ] List Package Types
- [ ] Create a Package Type
- [ ] Update or Delete Package Types
- [ ] Update/Delete a Package
- [ ] Check for a Pending Clone
- [ ] Check for a Pending Package Split
- [ ] Retrieve Cloud Server Profile ID
- [ ] Retrieve Upstream Domain Expiry Date
- [ ] Retrieve Session Limits for a Domain
- [ ] Retrieve Session Limits for a Package
- [ ] Retrieve Scheduled Tasks
- [ ] Create/Update/Delete a Scheduled Task
- [ ] Retrieve Sitemap Jobs for Multiple Packages
- [ ] Retrieve the Latest Sitemap Job
- [ ] Initiate a Sitemap Job
- [ ] Split Domains Out into Their Own Packages
- [ ] Cancel a Domain Transfer
- [ ] Change the IPS Tag for a .uk Domain
- [ ] Retrieve EPP Code
- [ ] Retrieve Transfer Information
- [ ] Amend Domain Lock Status
- [ ] Retrieve Domain Lock Status
- [ ] Modify an Incoming Transfer
- [ ] Resend Registrant Verification Email
- [ ] Retrieve Pending Transfer Status
- [ ] Retrieve a Disk Usage Report
- [ ] Retrieve Monthly Bandwidth and Disk Usage
- [ ] Retrieve WHOIS Information
- [ ] Recycle Application Pool
- [ ] Retrieve Application Pool Configuration
- [ ] Update Application Pool Configuration

## StackCP Users

- [x] Retrieve the Password Reset Email Template
- [ ] Set the Password Reset Email Template
- [x] List StackCP Users for a Domain
- [x] List StackCP Users for a Package
- [ ] Send a Password Reset Email
- [x] Retrieve a StackCP User
- [x] Retrieve FTP Locks for a StackCP User
- [x] Retrieve Grants for a StackCP User
- [ ] Retrieve a StackCP User Package Allowance
- [ ] Add a Package to a StackCP User Package Allowance
- [ ] Set the Packages on a StackCP User Package Allowance
- [x] List StackCP Tickets
- [x] Retrieve StackCP Ticket Configuration
- [x] Retrieve a StackCP Ticket
- [ ] Reply to a StackCP Ticket
- [x] Check if a StackCP User Exists
- [x] Retrieve StackCP User Configuration
- [ ] Create or Update StackCP Users
- [ ] Send a Welcome Email

## Domain Names

- [ ] Transfer a Domain Name
- [ ] List Domain Registration Periods
- [ ] List Premium TLD Types
- [ ] Search for Domain Names
- [ ] Retrieve Domain Verification Status
- [ ] List Domain Names
- [ ] Retrieve Your Nominet Brand
- [ ] Set Your Nominet Brand

## DNS & Nameservers

- [ ] Check Maximum Number of Nameservers for a Domain
- [ ] Update Nameservers for a Domain Name
- [ ] Retrieve Nameservers for a Domain
- [ ] Add Google Apps DNS
- [ ] Retrieve Google Apps DNS
- [ ] Add Google Apps Mail DNS
- [ ] Retrieve Google Apps Mail DNS
- [ ] Add Office 365 DNS
- [ ] Retrieve Office 365 DNS
- [ ] Retrieve Default DNS for a Package
- [ ] Retrieve Default DNS for a Domain
- [ ] Retrieve DNS for a Domain Name
- [ ] Update DNS for a Domain Name
- [ ] Retrieve DNSSEC Status
- [ ] Set DNSSEC Status
- [ ] List Virtual Nameserver Services
- [ ] Retrieve Virtual Nameserver Details
- [ ] Set the Virtual Nameserver Domain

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
- [ ] Add a Free SSL Certificate
- [ ] Retrieve Installed SSL Certificates
- [ ] Remove an SSL Certificate
- [ ] Retrieve Force HTTPS Status
- [ ] Force HTTPS for a Site
- [ ] Install an External SSL Certificate

## WordPress

- [ ] Amend/Remove a WordPress Plugin
- [ ] Retrieve Installed WordPress Plugins
- [ ] Clone a WordPress Site to or from Staging
- [ ] Check WordPress Staging Status
- [ ] Retrieve WordPress Administrator Users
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

- [ ] List CDN Features
- [ ] Retrieve a CDN Feature
- [ ] Purge CDN Cache for Multiple Packages
- [ ] Add a CDN Feature
- [ ] Add Multiple CDN Features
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

- [ ] Retrieve Blocked Countries
- [ ] Set Blocked Countries
- [ ] Retrieve Blocked IP Addresses
- [ ] Set Blocked IP Addresses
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

- [ ] List Installed Applications
- [ ] Add, Remove, or Update an Application
- [ ] Retrieve Installed Applications by Type Code
- [ ] Delete an Easy Builder Instance
- [ ] Install an Easy Builder Instance
- [ ] Set the Easy Builder Theme
- [ ] List Easy Builder Themes
- [ ] List Easy Builder Instances
- [ ] List Available One-Click Applications
- [ ] Install a One-Click Application
- [ ] Retrieve a Pending One-Click Install
- [ ] Reinstall Software

## Databases

- [ ] Assign an MSSQL Database to a Package
- [ ] Retrieve a Database
- [ ] Retrieve a Database User
- [ ] List MSSQL Databases
- [ ] Retrieve MSSQL Databases for a Package
- [ ] Create an MSSQL Database
- [ ] Remove an MSSQL Database
- [ ] Retrieve MySQL Databases
- [ ] Create a MySQL Database
- [ ] Remove a MySQL Database
- [ ] Update a MySQL User's Password
- [ ] Retrieve an MSSQL Database

## PHP Configuration

- [ ] Retrieve Available PHP Versions
- [ ] Retrieve Custom PHP Directives
- [ ] Retrieve Allowed PHP Configuration
- [ ] Update Custom PHP Directives
- [ ] Retrieve PHP Runtime Configuration
- [ ] Set PHP Runtime Configuration
- [ ] Retrieve the PHP Version
- [ ] Set the PHP Version

## Redirects & Caching

- [ ] Retrieve Directory Index Files
- [ ] Set Directory Index Configuration
- [ ] Retrieve Directory Indexing State
- [ ] Set Directory Indexing Configuration
- [ ] Retrieve Redirects for a Site
- [ ] Create/Update a Web Redirect
- [ ] Retrieve StackCache Settings
- [ ] Set StackCache Settings

## Cloud Servers

- [ ] Activate/Deactivate Cloud Server
- [ ] Add a Package to a Cloud Server
- [ ] Cancel a Timeline Storage Upgrade
- [ ] Set a Cloud Server's Optimisation Profile
- [ ] Reset a Cloud Server's Optimisation Profile
- [ ] Delete Packages from a Cloud Server
- [ ] Retrieve a Cloud Server
- [ ] Retrieve Package Creation Limits for a Cloud Server
- [ ] List Cloud Servers
- [ ] List Cloud Server Providers
- [ ] List Cloud Server Specs and Zones for a Provider
- [ ] Retrieve a Cloud Server's Name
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
- [ ] Retrieve a VPS Add-on
- [ ] List VPS Backups
- [ ] Update VPS Backup Settings
- [ ] Cancel a VPS
- [ ] Set the Root Password for a VPS
- [ ] Retrieve cPanel Information
- [ ] List VPS Disks
- [ ] Update Reverse DNS
- [ ] Retrieve Reverse DNS Configuration
- [ ] Retrieve VPS Information
- [ ] Add an IPv6 Address
- [ ] Retrieve Feature Limits for a Service
- [ ] Set the VPS Name
- [ ] Retrieve the VPS Name
- [ ] Retrieve Available Operating Systems
- [ ] Reboot a VPS
- [ ] Rebuild a VPS
- [ ] Shut Down a VPS
- [ ] Start a VPS
- [ ] Retrieve VNC Information
- [ ] Lock VNC
- [ ] Unlock VNC
- [ ] List VPS Services

## Website Turbo

- [ ] Assign a Package to Website Turbo
- [ ] Retrieve a Website Turbo Service
- [ ] List Website Turbo Services
- [ ] Unassign a Package from Website Turbo

## Timeline Backups

- [ ] List Database Timeline Storage Items
- [ ] List Database Snapshot Jobs
- [ ] List All Timeline Storage Items for a Package
- [ ] List Mailbox Snapshot Jobs
- [ ] Retrieve Timeline Storage site item
- [ ] Retrieve Your Timeline Storage Service
- [ ] List Timeline Storage Services
- [ ] List Web Snapshot Jobs
- [ ] List Mailbox Timeline Storage Items
- [ ] Restore a Database Snapshot
- [ ] Restore a Mailbox Snapshot
- [ ] Restore a Web Snapshot
- [ ] Take a Database Snapshot
- [ ] Take a Mailbox Snapshot
- [ ] Take a Web Snapshot
- [ ] List Web Timeline Storage Items
