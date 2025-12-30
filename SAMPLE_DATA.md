# Sample Test Data for Distributed Office System

This document provides sample data to help you test the system after deployment.

## Initial Setup

### 1. First Admin User (Manual Creation)

Create via Firebase Console:

**Authentication:**
- Email: `admin@office.lk`
- Password: `Admin@123456`

**Firestore Document:** `users/{generated-uid}`
```json
{
  "uid": "[auto-generated-uid]",
  "name": "System Administrator",
  "email": "admin@office.lk",
  "role": "admin",
  "officeId": null,
  "createdAt": "2025-12-30T00:00:00Z",
  "updatedAt": "2025-12-30T00:00:00Z"
}
```

## Test Offices

Login as admin and create these offices:

### Central Offices

1. **Central Office - Colombo**
   - Name: Central Office Colombo
   - Type: central
   - Parent: null

2. **Central Office - Kandy**
   - Name: Central Office Kandy
   - Type: central
   - Parent: null

### Sub Offices

1. **Sub Office - Colombo 1**
   - Name: Sub Office Colombo 01
   - Type: sub
   - Parent: Central Office Colombo

2. **Sub Office - Colombo 7**
   - Name: Sub Office Colombo 07
   - Type: sub
   - Parent: Central Office Colombo

3. **Sub Office - Kandy City**
   - Name: Sub Office Kandy City
   - Type: sub
   - Parent: Central Office Kandy

### ID Issuers

1. **National ID Issuer - Main**
   - Name: National ID Issuer Colombo
   - Type: issuer
   - Parent: null

2. **National ID Issuer - Regional**
   - Name: National ID Issuer Kandy
   - Type: issuer
   - Parent: null

## Test Users

Create these users via Admin Dashboard:

### Central Office Users

1. **Central User - Colombo**
   - Name: Nimal Perera
   - Email: nimal.central@office.lk
   - Password: Central@123
   - Role: central
   - Office: Central Office Colombo

2. **Central User - Kandy**
   - Name: Kumari Silva
   - Email: kumari.central@office.lk
   - Password: Central@123
   - Role: central
   - Office: Central Office Kandy

### Sub Office Users

1. **Sub User - Colombo 01**
   - Name: Kamal Fernando
   - Email: kamal.sub@office.lk
   - Password: SubOffice@123
   - Role: sub
   - Office: Sub Office Colombo 01

2. **Sub User - Colombo 07**
   - Name: Sanduni Wickramasinghe
   - Email: sanduni.sub@office.lk
   - Password: SubOffice@123
   - Role: sub
   - Office: Sub Office Colombo 07

3. **Sub User - Kandy City**
   - Name: Ruwan Rajapaksa
   - Email: ruwan.sub@office.lk
   - Password: SubOffice@123
   - Role: sub
   - Office: Sub Office Kandy City

### ID Issuer Users

1. **Issuer User - Colombo**
   - Name: Samanthi Dias
   - Email: samanthi.issuer@office.lk
   - Password: Issuer@123
   - Role: issuer
   - Office: National ID Issuer Colombo

2. **Issuer User - Kandy**
   - Name: Chandana Gunasekara
   - Email: chandana.issuer@office.lk
   - Password: Issuer@123
   - Role: issuer
   - Office: National ID Issuer Kandy

## Test Applications

### Sample Application 1

Login as: `kamal.sub@office.lk`

**Application Details:**
- Applicant Name: Dilshan Madushanka
- NIC: 199856789V (Old format)
- Date of Birth: 1998-03-15
- Photo: Upload any sample ID photo
- Submit to: Central Office Colombo

### Sample Application 2

Login as: `sanduni.sub@office.lk`

**Application Details:**
- Applicant Name: Chamodi Liyanage
- NIC: 200012345678 (New format)
- Date of Birth: 2000-05-20
- Photo: Upload any sample ID photo
- Submit to: Central Office Colombo

### Sample Application 3

Login as: `ruwan.sub@office.lk`

**Application Details:**
- Applicant Name: Tharindu Jayasuriya
- NIC: 199567890X (Old format)
- Date of Birth: 1995-08-10
- Photo: Upload any sample ID photo
- Submit to: Central Office Kandy

### Sample Application 4

Login as: `kamal.sub@office.lk`

**Application Details:**
- Applicant Name: Nethmi Perera
- NIC: 199887654321 (New format)
- Date of Birth: 1998-11-25
- Photo: Upload any sample ID photo
- Submit to: Central Office Colombo

### Sample Application 5 (For Rejection Test)

Login as: `sanduni.sub@office.lk`

**Application Details:**
- Applicant Name: Test Reject User
- NIC: 199123456V
- Date of Birth: 1991-01-01
- Photo: Upload poor quality photo
- Submit to: Central Office Colombo
- Note: This will be rejected to test rejection flow

## Test Workflow Scenarios

### Scenario 1: Complete Approval Flow

1. **Sub Office** (`kamal.sub@office.lk`):
   - Create application for Dilshan Madushanka
   - Upload photo
   - Submit to Central Office Colombo

2. **Central Office** (`nimal.central@office.lk`):
   - Review application
   - Approve application
   - Forward to: National ID Issuer Colombo

3. **ID Issuer** (`samanthi.issuer@office.lk`):
   - Review application
   - Final approval
   - Issue ID

### Scenario 2: Central Office Rejection

1. **Sub Office** (`sanduni.sub@office.lk`):
   - Create application for Test Reject User
   - Submit to Central Office Colombo

2. **Central Office** (`nimal.central@office.lk`):
   - Review application
   - Reject with reason: "Photo quality is poor, please resubmit"

### Scenario 3: Issuer Rejection

1. **Sub Office** (`kamal.sub@office.lk`):
   - Create application
   - Submit

2. **Central Office** (`nimal.central@office.lk`):
   - Approve and forward to issuer

3. **ID Issuer** (`samanthi.issuer@office.lk`):
   - Review application
   - Reject with reason: "Additional verification required"

### Scenario 4: Multiple Sub Offices

1. **Sub Office Colombo 01**:
   - Submit 2 applications

2. **Sub Office Colombo 07**:
   - Submit 2 applications

3. **Central Office Colombo**:
   - Should see all 4 applications
   - Process each separately

## Valid NIC Formats for Testing

### Old Format (9 digits + V/X)
- 123456789V
- 199856789V
- 199567890X
- 198723456V
- 200045678V

### New Format (12 digits)
- 199912345678
- 200012345678
- 199887654321
- 200156789012
- 199678901234

## Sample Rejection Reasons

Use these for testing rejection flows:

1. "Photo quality is not acceptable. Please submit a clear photo."
2. "NIC number does not match with database records."
3. "Document verification failed. Please resubmit with original documents."
4. "Applicant information incomplete or incorrect."
5. "Additional verification required before ID issuance."

## Testing Checklist

- [ ] Admin can create all types of offices
- [ ] Admin can register users for all roles
- [ ] Central office can create sub offices
- [ ] Sub office can create applications
- [ ] Photo upload works (size limit enforced)
- [ ] NIC validation works (old and new formats)
- [ ] Central office can see only their sub office applications
- [ ] Central office can approve/reject applications
- [ ] Issuer can see only centrally-approved applications
- [ ] Issuer can issue IDs
- [ ] Application status updates correctly
- [ ] Statistics display correctly on all dashboards
- [ ] Role-based routing works
- [ ] Unauthorized users cannot access other dashboards
- [ ] Logout works correctly

## Performance Testing

Create multiple applications to test:

1. **Load Test**:
   - Create 50+ applications from different sub offices
   - Verify pagination/scrolling works
   - Check loading performance

2. **Concurrent Users**:
   - Login from multiple accounts simultaneously
   - Perform actions concurrently
   - Verify no data conflicts

3. **Large Photos**:
   - Test with photos close to 5MB limit
   - Verify upload progress
   - Check storage limits

## Security Testing

1. **Role Switching**:
   - Login as sub office user
   - Try to access `/admin` route directly
   - Should redirect to sub office dashboard

2. **Direct Data Access**:
   - Try to read applications not belonging to your office
   - Should fail with permission denied

3. **Function Security**:
   - Try to call Cloud Functions with incorrect roles
   - Should return permission denied errors

## Notes

- All passwords should be changed in production
- Use real email addresses for production users
- Sample data is for testing only
- Delete test data before going live
- Ensure all users logout after testing

---

**Last Updated:** December 30, 2025
