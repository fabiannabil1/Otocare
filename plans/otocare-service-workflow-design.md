# OtoCare Service Workflow Design

> **Blueprint for Complete End-to-End Service Process**
> Covers DROP-OFF, ANTAR-JEMPUT (Pickup & Delivery), and SCHEDULE (Penjadwalan)
> Status: Design Phase | Target: Backend + Frontend Implementation

---

## Table of Contents

1. [Order Status State Machine](#1-order-status-state-machine)
2. [DROP-OFF Flow](#2-drop-off-service-flow-customer-datang-ke-bengkel)
3. [ANTAR-JEMPUT Flow](#3-antar-jemput-pickup--delivery-service-flow)
4. [SCHEDULE Flow](#4-schedule-penjadwalan-service-flow)
5. [Workshop Internal Process](#5-workshop-internal-process-proses-bisnis-bengkel)
6. [Approval & Transparency Workflow](#6-approval--transparency-workflow)
7. [Driver Module Design](#7-driver-module-design)
8. [Schema Additions Needed](#8-schema-additions-needed)
9. [New API Endpoints Needed](#9-new-api-endpoints-needed)
10. [Synchronization Design](#10-synchronization-design-how-mitra-mechanic-and-driver-stay-in-sync)

---

## 1. Order Status State Machine

### 1.1 Complete Status Enum (Existing + New)

```
┌─────────────────────────────────────────────────────────┐
│                 OrderStatus Enum (Final)                 │
├──────────┬──────────────────────────────────────────────┤
│ PENDING  │ Order created, awaiting initial processing    │
│ SCHEDULED│ Scheduled for future date (NEW)               │
│ CONFIRMED│ Mitra confirmed the order/schedule (NEW)      │
│ DRIVER_  │ Driver assigned for pickup (antar-jemput)     │
│ ASSIGNED │                                               │
│ DRIVER_TO│ Driver en route to pickup location (NEW)      │
│ _PICKUP  │                                               │
│ ARRIVED_ │ Driver arrived at customer pickup location    │
│ AT_PICKUP│                                               │
│ PICKED_UP│ Driver has picked up motorcycle (NEW)         │
│ AT_MITRA │ Motorcycle arrived at workshop                │
│ RECEIVED │ Workshop confirmed physical receipt of unit   │
│ _BY_MITRA│                                               │
│ INSPECT- │ Workshop inspecting, taking BEFORE photos NEW │
│ ING      │                                               │
│ WAITING_ │ Waiting for customer approval on addl items   │
│ APPROVAL │                                               │
│ IN_      │ Work actively being performed by mechanics    │
│ PROGRESS │                                               │
│ COMPLETED│ All work done, AFTER photos taken             │
│ READY_FOR│ Customer can pick up (DROP-OFF only) (NEW)    │
│ _PICKUP  │                                               │
│ DELIVER- │ Driver delivering motorcycle back (antar-     │
│ ING      │ jemput only)                                  │
│ FINISHED │ Order fully complete, motorcycle with customer│
│ CANCELLED│ Order cancelled                               │
└──────────┴──────────────────────────────────────────────┘
```

### 1.2 State Transition Diagram

```
                    ┌──────────────┐
                    │   PENDING    │
                    └──────┬───────┘
                           │
              ┌────────────┼────────────┐
              ▼            ▼            ▼
        ┌──────────┐ ┌──────────┐ ┌───────────┐
        │SCHEDULED │ │CONFIRMED │ │ CANCELLED │
        └────┬─────┘ └────┬─────┘ └───────────┘
             │            │
             └─────┬──────┘
                   │
         ┌─────────┴─────────┐
         │  Service Type?    │
         └─────────┬─────────┘
                   │
    ┌──────────────┼──────────────┐
    ▼              ▼              ▼
┌─────────┐  ┌───────────┐  ┌──────────┐
│DROP_OFF │  │ANTAR_JEMPUT│  │ SCHEDULE │
│  path   │  │   path     │  │  path    │
└────┬────┘  └─────┬──────┘  └────┬─────┘
     │             │              │
     │    ┌────────┘              │
     │    ▼                       │
     │ ┌──────────────┐           │
     │ │DRIVER_ASSIGNED│          │
     │ └──────┬───────┘           │
     │        ▼                   │
     │ ┌──────────────┐           │
     │ │DRIVER_TO_    │           │
     │ │PICKUP        │           │
     │ └──────┬───────┘           │
     │        ▼                   │
     │ ┌──────────────┐           │
     │ │ARRIVED_AT_   │           │
     │ │PICKUP        │           │
     │ └──────┬───────┘           │
     │        ▼                   │
     │ ┌──────────────┐           │
     │ │PICKED_UP     │           │
     │ └──────┬───────┘           │
     │        │                   │
     └───┐    │    ┌──────────────┘
         ▼    ▼    ▼
     ┌────────────────┐
     │   AT_MITRA     │
     └───────┬────────┘
             ▼
     ┌────────────────┐
     │RECEIVED_BY_    │
     │MITRA           │
     └───────┬────────┘
             ▼
     ┌────────────────┐
     │  INSPECTING    │◄──────────┐
     └───────┬────────┘           │
             │                    │
    ┌────────┼────────┐           │
    ▼        ▼        ▼           │
┌────────┐┌────────┐┌──────────┐ │
│NO_EXTRA││EXTRA   ││ CANCELLED│ │
│(direct)││FOUND   │└──────────┘ │
└───┬────┘└───┬────┘             │
    │         ▼                  │
    │   ┌────────────┐           │
    │   │WAITING_    │           │
    │   │APPROVAL    │           │
    │   └─────┬──────┘           │
    │         │                  │
    │    ┌────┼────┐             │
    │    ▼    ▼    ▼             │
    │  ┌────┐┌────┐┌──────────┐ │
    │  │APPR││REJ ││ CANCELLED│ │
    │  │OVED││ECT │└──────────┘ │
    │  └──┬─┘└──┬─┘             │
    │     │     │                │
    │     │     └────────────────┘ (return to INSPECTING
    │     │                          if re-inspection needed,
    │     ▼                          or IN_PROGRESS directly)
    │  ┌────────────┐
    └─►│IN_PROGRESS │
       └─────┬──────┘
             ▼
       ┌────────────┐
       │ COMPLETED  │
       └─────┬──────┘
             │
    ┌────────┼────────┐
    ▼        ▼        ▼
┌────────┐┌────────┐┌──────────┐
│DROP_OFF││ANTAR_  ││ CANCELLED│
│        ││JEMPUT  │└──────────┘
└───┬────┘└───┬────┘
    ▼         ▼
┌────────┐┌──────────┐
│READY_  ││DELIVERING│
│FOR_    │└────┬─────┘
│PICKUP  │     ▼
└───┬────┘┌──────────┐
    │     │ FINISHED │
    │     └──────────┘
    ▼
┌──────────┐
│ FINISHED │
└──────────┘
```

### 1.3 Guard Conditions Per Transition

| From | To | Guard Condition |
|------|----|-----------------|
| `PENDING` | `SCHEDULED` | `scheduledAt` is set AND is in the future |
| `PENDING` | `CONFIRMED` | Mitra explicitly confirms (no scheduling needed) |
| `PENDING` | `CANCELLED` | Customer or Admin cancels; no work has started |
| `SCHEDULED` | `CONFIRMED` | Mitra confirms the scheduled appointment |
| `SCHEDULED` | `CANCELLED` | Customer cancels before confirmation |
| `CONFIRMED` | `DRIVER_ASSIGNED` | serviceType=`PICKUP_DELIVERY` AND driver assigned |
| `CONFIRMED` | `AT_MITRA` | serviceType=`DROP_OFF` AND customer arrives at workshop |
| `CONFIRMED` | `CANCELLED` | Customer cancels before unit at mitra |
| `DRIVER_ASSIGNED` | `DRIVER_TO_PICKUP` | Driver confirms they are heading to customer |
| `DRIVER_TO_PICKUP` | `ARRIVED_AT_PICKUP` | Driver arrives at customer location |
| `ARRIVED_AT_PICKUP` | `PICKED_UP` | Motorcycle loaded, BEFORE_PICKUP photo taken |
| `PICKED_UP` | `AT_MITRA` | Driver arrives at workshop with motorcycle |
| `AT_MITRA` | `RECEIVED_BY_MITRA` | Mitra confirms physical inspection of unit |
| `AT_MITRA` | `CANCELLED` | Issue found (e.g., wrong vehicle, customer dispute) |
| `RECEIVED_BY_MITRA` | `INSPECTING` | Mitra starts inspection, takes BEFORE photos |
| `INSPECTING` | `WAITING_APPROVAL` | Additional services identified, approval requested |
| `INSPECTING` | `IN_PROGRESS` | No additional services needed, work starts directly |
| `WAITING_APPROVAL` | `IN_PROGRESS` | Customer approves ALL pending approvals |
| `WAITING_APPROVAL` | `INSPECTING` | Customer rejects; mitra re-inspects or adjusts |
| `WAITING_APPROVAL` | `CANCELLED` | Customer rejects and cancels entire order |
| `IN_PROGRESS` | `COMPLETED` | ALL jobs DONE, AFTER photos taken |
| `COMPLETED` | `READY_FOR_PICKUP` | serviceType=`DROP_OFF`, customer notified |
| `COMPLETED` | `DELIVERING` | serviceType=`PICKUP_DELIVERY`, driver assigned for return |
| `READY_FOR_PICKUP` | `FINISHED` | Customer picks up motorcycle, payment settled |
| `DELIVERING` | `FINISHED` | Driver delivers, customer confirms receipt |
| `*` (any non-terminal) | `CANCELLED` | Customer requests cancel OR admin force-cancels |

### 1.4 Status Transition Enforcement (Backend)

Every status update API **MUST** validate:

```typescript
const VALID_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING:              ['SCHEDULED', 'CONFIRMED', 'CANCELLED'],
  SCHEDULED:            ['CONFIRMED', 'CANCELLED'],
  CONFIRMED:            ['DRIVER_ASSIGNED', 'AT_MITRA', 'CANCELLED'],
  DRIVER_ASSIGNED:      ['DRIVER_TO_PICKUP', 'CANCELLED'],
  DRIVER_TO_PICKUP:     ['ARRIVED_AT_PICKUP', 'CANCELLED'],
  ARRIVED_AT_PICKUP:    ['PICKED_UP', 'CANCELLED'],
  PICKED_UP:            ['AT_MITRA', 'CANCELLED'],
  AT_MITRA:             ['RECEIVED_BY_MITRA', 'CANCELLED'],
  RECEIVED_BY_MITRA:    ['INSPECTING', 'CANCELLED'],
  INSPECTING:           ['WAITING_APPROVAL', 'IN_PROGRESS', 'CANCELLED'],
  WAITING_APPROVAL:     ['IN_PROGRESS', 'INSPECTING', 'CANCELLED'],
  IN_PROGRESS:          ['COMPLETED', 'CANCELLED'],
  COMPLETED:            ['READY_FOR_PICKUP', 'DELIVERING', 'CANCELLED'],
  READY_FOR_PICKUP:     ['FINISHED', 'CANCELLED'],
  DELIVERING:           ['FINISHED', 'CANCELLED'],
  FINISHED:             [],   // Terminal state
  CANCELLED:            [],   // Terminal state
};
```

**Additional guard checks** (beyond transition map):
- `CONFIRMED → AT_MITRA`: Require `serviceType === 'DROP_OFF'`
- `CONFIRMED → DRIVER_ASSIGNED`: Require `serviceType === 'PICKUP_DELIVERY'`
- `COMPLETED → READY_FOR_PICKUP`: Require `serviceType === 'DROP_OFF'`
- `COMPLETED → DELIVERING`: Require `serviceType === 'PICKUP_DELIVERY'`
- `IN_PROGRESS → COMPLETED`: Require ALL Jobs for this order have status `DONE`
- `COMPLETED → DELIVERING`: Require `driverId` is assigned
- `* → CANCELLED`: Require actor is Customer or Admin (Mitra cannot cancel unilaterally after work starts)

---

## 2. DROP-OFF Service Flow (Customer Datang ke Bengkel)

**Service Type**: `DROP_OFF`
**Overview**: Customer brings motorcycle directly to workshop. Workshop inspects, gets approval for extras, completes work, customer picks up.

### Step-by-Step Flow

| # | Actor | Action | System Trigger | Data Changes | UI State |
|---|-------|--------|---------------|--------------|----------|
| 1 | **Customer** | Opens app, selects workshop, chooses DROP-OFF service type, selects motorcycle, selects services, writes complaint | Frontend form | N/A | Sees booking wizard with DROP-OFF tab active |
| 2 | **Customer** | Submits booking | `POST /api/v1/user/orders` | **Order** created (status=`PENDING`, serviceType=`DROP_OFF`, ticketId auto-generated). **OrderItem[]** created (isApproved=true for initially selected). **PaymentTransaction** created (status=`PENDING`). **OrderStatusHistory** created. Mitra `currentServiceCount` incremented. | Redirected to order tracking page, sees "Pesanan Dibuat — Silakan bawa motor ke bengkel" |
| 3 | **Mitra** | Receives new order notification on dashboard | Polling or WebSocket | N/A | Dashboard shows new PENDING order card with customer details |
| 4 | **Mitra** | Reviews order, confirms acceptance | `PATCH /api/v1/mitra/orders/:id/confirm` | Order status → `CONFIRMED`. StatusHistory added. | Order card moves to "Dikonfirmasi" section. Customer sees status update |
| 5 | **Customer** | Travels to workshop location | N/A (physical) | N/A | Sees workshop address, map direction link, order status "Dikonfirmasi — Bawa Motor ke Bengkel" |
| 6 | **Customer** | Arrives at workshop, hands over motorcycle | Physical handover | N/A | N/A |
| 7 | **Mitra** | Confirms motorcycle received at workshop | `POST /api/v1/mitra/orders/:id/confirm-receipt` | Order status → `RECEIVED_BY_MITRA`. StatusHistory added. | Order moves to "Diterima" section. Customer gets notification "Motor sudah diterima bengkel" |
| 8 | **Mitra** | Starts inspection — takes BEFORE photos of motorcycle (odometer, body condition, areas related to complaint) | `POST /api/v1/mitra/orders/:id/photos` (multiple, type=`BEFORE`) | **OrderPhoto[]** created. | Photo gallery appears on mitra dashboard. Customer can view BEFORE photos in their order tracking |
| 9 | **Mitra** | Updates order to INSPECTING | `PATCH /api/v1/mitra/orders/:id/status` (status=`INSPECTING`) | Order status → `INSPECTING`. StatusHistory added. | Order moves to "Pengecekan" section |
| 10 | **Mitra** | Inputs diagnosis & inspection notes | `PATCH /api/v1/mitra/orders/:id/diagnose` | Order.diagnosis and Order.inspectionNotes updated. | Diagnosis displayed on order detail. Customer sees "Hasil Pengecekan: [diagnosis]" |
| 11a | **Mitra** | (Path A) No additional services needed → proceeds to work | `PATCH /api/v1/mitra/orders/:id/status` (status=`IN_PROGRESS`) | Order status → `IN_PROGRESS`. Jobs auto-created for each OrderItem. | Moves to step 15 |
| 11b | **Mitra** | (Path B) Finds issues requiring additional services. Creates Approval requests with: title, description, additional price, photo evidence of issue | `POST /api/v1/mitra/orders/:id/approvals` (one per additional item) | **Approval[]** created (status=`PENDING`), linked to new OrderItems (isApproved=false). Order status → `WAITING_APPROVAL`. | Approval cards shown with photo evidence, price breakdown |
| 12 | **Customer** | Receives notification: "Bengkel mengajukan tambahan servis. Mohon review dan setujui." | Push notification / polling | N/A | Sees approval request in order detail: item name, description, price, photo of the issue. Two buttons: SETUJU / TOLAK |
| 13a | **Customer** | Approves all items | `POST /api/v1/user/orders/:id/approvals/:approvalId/respond` (status=`APPROVED`) | Approval status → `APPROVED`. OrderItem.isApproved → true. All approvals resolved → Order status → `IN_PROGRESS`. TotalPrice recalculated. PaymentTransaction.amount updated. | Sees "Item tambahan disetujui" confirmation. Order moves to "Dalam Pengerjaan" |
| 13b | **Customer** | Rejects specific items | `POST /api/v1/user/orders/:id/approvals/:approvalId/respond` (status=`REJECTED`, reason provided) | Approval status → `REJECTED`. Associated OrderItem deleted. Order returns to `INSPECTING` for re-evaluation or directly to `IN_PROGRESS` if other approved items exist. | Sees "Item ditolak" with reason. Mitra notified of rejection |
| 14 | **Mitra** | (If rejected) Reviews rejection reason, may adjust proposal or proceed with only approved items | `PATCH /api/v1/mitra/orders/:id/status` (status=`IN_PROGRESS`) | Order status → `IN_PROGRESS` | Moves forward |
| 15 | **Mitra** | Assigns mechanics to each OrderItem (creates Jobs) | `POST /api/v1/mitra/orders/:id/jobs` (mechanicId + orderItemId) | **Job[]** created (status=`TODO`). | Order detail shows mechanic assignments per task |
| 16 | **Mechanic** | Views assigned jobs on mechanic dashboard | `GET /api/v1/mechanic/jobs` | N/A | Sees TODO jobs list with task description, vehicle info |
| 17 | **Mechanic** | Starts work on a job | `PATCH /api/v1/mechanic/jobs/:id/start` | Job status → `IN_PROGRESS`, startedAt set. | Job card shows "Sedang Dikerjakan" status |
| 18 | **Mechanic** | Completes job, adds notes if needed | `PATCH /api/v1/mechanic/jobs/:id/complete` | Job status → `DONE`, completedAt set. | Job card shows "Selesai" with green check |
| 19 | **Mitra** | Monitors: all jobs DONE → takes AFTER photos (completed work, replaced parts, final condition) | `POST /api/v1/mitra/orders/:id/photos` (type=`AFTER`) | **OrderPhoto[]** created (type=`AFTER`). | Photo gallery updated with after photos |
| 20 | **Mitra** | Marks order as COMPLETED | `PATCH /api/v1/mitra/orders/:id/status` (status=`COMPLETED`) | Order status → `COMPLETED`. StatusHistory added. | Order moves to "Selesai — Siap Diambil" |
| 21 | **Mitra** | Sets order ready for pickup | `PATCH /api/v1/mitra/orders/:id/status` (status=`READY_FOR_PICKUP`) | Order status → `READY_FOR_PICKUP`. | Customer gets notification "Motor sudah siap diambil di bengkel" |
| 22 | **Customer** | Arrives at workshop, inspects motorcycle, confirms satisfaction | Physical inspection | N/A | Sees AFTER photos, can compare with BEFORE photos |
| 23 | **Customer** | Completes payment (if not pre-paid) | `POST /api/v1/user/orders/:id/pay` or physical cash | PaymentTransaction status → `PAID`, paymentMethod set, paidAt set. | Payment confirmation displayed |
| 24 | **Mitra** | Confirms handover to customer | `PATCH /api/v1/mitra/orders/:id/status` (status=`FINISHED`) | Order status → `FINISHED`. StatusHistory added. Mitra currentServiceCount decremented. | Order moves to "Riwayat". Customer gets receipt/invoice summary |
| 25 | **Customer** | Can rate/review workshop (future feature) | N/A | N/A | Sees "Servis Selesai" with order summary |

**DROP-OFF Status Sequence:**
`PENDING → CONFIRMED → RECEIVED_BY_MITRA → INSPECTING → [WAITING_APPROVAL] → IN_PROGRESS → COMPLETED → READY_FOR_PICKUP → FINISHED`

---

## 3. ANTAR-JEMPUT (Pickup & Delivery) Service Flow

**Service Type**: `PICKUP_DELIVERY`
**Overview**: Customer selects workshop. Driver picks up motorcycle from customer location → delivers to workshop → workshop performs service (with approval cycle) → driver returns motorcycle to customer.

### Step-by-Step Flow

| # | Actor | Action | System Trigger | Data Changes | UI State |
|---|-------|--------|---------------|--------------|----------|
| 1 | **Customer** | Opens app, selects workshop, chooses ANTAR-JEMPUT service type, selects motorcycle, selects services, writes complaint, sets pickup location on map, sets pickup address | Frontend form | N/A | Sees booking wizard with ANTAR-JEMPUT tab active |
| 2 | **Customer** | Submits booking | `POST /api/v1/user/orders` | **Order** created (status=`PENDING`, serviceType=`PICKUP_DELIVERY`, pickupLat, pickupLng, pickupAddress from form). **OrderItem[]** created. **PaymentTransaction** created. **OrderStatusHistory** created. | Redirected to order tracking. Sees "Pesanan Dibuat — Menunggu konfirmasi bengkel" |
| 3 | **Mitra** | Receives new order notification | Polling/WebSocket | N/A | Dashboard shows new PENDING order card with pickup location map |
| 4 | **Mitra** | Reviews order, confirms acceptance | `PATCH /api/v1/mitra/orders/:id/confirm` | Order status → `CONFIRMED`. | Order confirmed. Customer notified. |
| 5 | **System/Mitra** | Assigns available driver for pickup | `POST /api/v1/mitra/orders/:id/assign-driver` or auto-assign | Order.driverId set. Order status → `DRIVER_ASSIGNED`. | Driver receives new pickup task notification |
| 6 | **Driver** | Receives pickup task on dashboard, reviews details, accepts job | `POST /api/v1/driver/orders/:id/accept` | Driver confirms acceptance (optional auto-accept). | Task appears in "Tahap 1: Penjemputan" |
| 7 | **Driver** | Starts heading to customer location | `PATCH /api/v1/driver/orders/:id/status` (status=`DRIVER_TO_PICKUP`) | Order status → `DRIVER_TO_PICKUP`. | Driver sees navigation to customer. Customer sees "Driver menuju lokasi Anda" with driver info |
| 8 | **Driver** | Arrives at customer pickup location | `PATCH /api/v1/driver/orders/:id/status` (status=`ARRIVED_AT_PICKUP`) | Order status → `ARRIVED_AT_PICKUP`. | Customer notified "Driver sudah di lokasi penjemputan" |
| 9 | **Driver** | Meets customer, verifies motorcycle condition, takes PICKUP photo evidence | `POST /api/v1/driver/orders/:id/photos` (type=`PICKUP`, photo of motorcycle at pickup) | **OrderPhoto** created (type=`PICKUP`, uploadedBy=`DRIVER`). | Photo saved as pickup evidence |
| 10 | **Driver** | Confirms motorcycle picked up | `PATCH /api/v1/driver/orders/:id/status` (status=`PICKED_UP`) | Order status → `PICKED_UP`. | Customer notified "Motor sudah dijemput" with pickup photo |
| 11 | **Driver** | Transports motorcycle to workshop | Physical transportation | N/A | Customer can see driver en route to workshop (future: live tracking) |
| 12 | **Driver** | Arrives at workshop, hands over motorcycle | `PATCH /api/v1/driver/orders/:id/status` (status=`AT_MITRA`) | Order status → `AT_MITRA`. | Mitra notified "Motor tiba di bengkel". Customer sees "Motor tiba di bengkel" |
| 13 | **Mitra** | Inspects motorcycle physically, confirms receipt | `POST /api/v1/mitra/orders/:id/confirm-receipt` | Order status → `RECEIVED_BY_MITRA`. | Customer sees "Motor dikonfirmasi diterima bengkel" |
| 14 | **Mitra** | Starts inspection, takes BEFORE photos | `POST /api/v1/mitra/orders/:id/photos` (type=`BEFORE`) | **OrderPhoto[]** created. Order status → `INSPECTING`. | Photo gallery visible to customer |
| 15 | **Mitra** | Inputs diagnosis | `PATCH /api/v1/mitra/orders/:id/diagnose` | Order.diagnosis updated. | Customer sees diagnosis |
| 16a | **Mitra** | (Path A) No extras → starts work | `PATCH /api/v1/mitra/orders/:id/status` (status=`IN_PROGRESS`) | Order status → `IN_PROGRESS`. Jobs created. | Goes to step 22 |
| 16b | **Mitra** | (Path B) Creates approval requests for additional services | `POST /api/v1/mitra/orders/:id/approvals` | **Approval[]** created. Order status → `WAITING_APPROVAL`. | Customer receives approval request |
| 17-21 | **Customer + Mitra** | Approval cycle (same as DROP-OFF steps 12-14) | See DROP-OFF section | See DROP-OFF section | See DROP-OFF section |
| 22 | **Mitra** | Assigns mechanics, creates Jobs | `POST /api/v1/mitra/orders/:id/jobs` | **Job[]** created. | Mechanics see assigned tasks |
| 23-25 | **Mechanic** | Executes jobs (TODO → IN_PROGRESS → DONE) | `PATCH /api/v1/mechanic/jobs/:id/start` and `/complete` | Job statuses updated with timestamps | Mechanic dashboard updates |
| 26 | **Mitra** | Verifies all jobs DONE, takes AFTER photos of completed work | `POST /api/v1/mitra/orders/:id/photos` (type=`AFTER`) | **OrderPhoto[]** created. | Customer sees after photos |
| 27 | **Mitra** | Marks order as COMPLETED | `PATCH /api/v1/mitra/orders/:id/status` (status=`COMPLETED`) | Order status → `COMPLETED`. | Customer notified "Servis selesai, menunggu pengantaran" |
| 28 | **System/Mitra** | Assigns driver for return delivery (can be same or different driver) | `POST /api/v1/mitra/orders/:id/assign-driver` (return=true) | Order.driverId updated (if different). Order status → `DELIVERING`. | Driver receives return delivery task |
| 29 | **Driver** | Accepts delivery task, loads motorcycle | `POST /api/v1/driver/orders/:id/accept` | N/A | Task in "Tahap 3: Pengantaran" |
| 30 | **Driver** | Heads to customer delivery location | Navigation | N/A | Customer sees "Driver mengantar motor Anda" |
| 31 | **Driver** | Arrives at customer location, takes DELIVERY photo of motorcycle | `POST /api/v1/driver/orders/:id/photos` (type=`DELIVERY`) | **OrderPhoto** created (type=`DELIVERY`). | Customer sees delivery photo |
| 32 | **Customer** | Inspects motorcycle, confirms satisfaction | Physical inspection | N/A | Sees BEFORE/AFTER comparison |
| 33 | **Driver** | Confirms delivery complete, customer accepts | `PATCH /api/v1/driver/orders/:id/status` (status=`FINISHED`) | Order status → `FINISHED`. Mitra currentServiceCount decremented. | Customer gets "Motor sudah diterima kembali" |
| 34 | **Customer** | Completes payment | `POST /api/v1/user/orders/:id/pay` | PaymentTransaction updated (if not pre-paid). | Receipt/invoice shown |
| 35 | **Customer** | Can rate driver and workshop (future) | N/A | N/A | Rating prompt |

**ANTAR-JEMPUT Status Sequence:**
`PENDING → CONFIRMED → DRIVER_ASSIGNED → DRIVER_TO_PICKUP → ARRIVED_AT_PICKUP → PICKED_UP → AT_MITRA → RECEIVED_BY_MITRA → INSPECTING → [WAITING_APPROVAL] → IN_PROGRESS → COMPLETED → DELIVERING → FINISHED`

---

## 4. SCHEDULE (Penjadwalan) Service Flow

**Service Type**: `SCHEDULE` (new)
**Overview**: Customer schedules a future service appointment. Can be combined with DROP-OFF or PICKUP. Workshop confirms the schedule. Mitra can manage capacity/calendar.

### Key Scheduling Fields on Order:
- `scheduledAt`: DateTime — the scheduled service date/time
- `scheduleType`: DROP_OFF | PICKUP_DELIVERY — whether the scheduled service is drop-off or with pickup
- `scheduleNotes`: String? — customer notes for scheduling

### Step-by-Step Flow

| # | Actor | Action | System Trigger | Data Changes | UI State |
|---|-------|--------|---------------|--------------|----------|
| 1 | **Customer** | Opens booking wizard, selects SCHEDULE service type, picks future date/time, chooses drop-off or pickup sub-type | Frontend form | N/A | Calendar picker shown. Time slots displayed based on workshop capacity |
| 2 | **Customer** | Selects motorcycle, services, complaint, location (if pickup) | Frontend form | N/A | Booking wizard with schedule tab |
| 3 | **Customer** | Submits scheduled booking | `POST /api/v1/user/orders` | **Order** created (status=`SCHEDULED`, serviceType=`SCHEDULE`, scheduledAt set, scheduleType set). Mitra `currentServiceCount` NOT incremented yet. | Redirected to order tracking. Sees "Pesanan Dijadwalkan — Menunggu konfirmasi bengkel" with countdown to scheduled date |
| 4 | **System** | Validates no scheduling conflict | During order creation | Checks: (a) scheduledAt > now, (b) no duplicate schedule for same vehicle, (c) mitra has capacity at that time | Error if conflict detected |
| 5 | **Mitra** | Receives scheduled order notification | Polling/WebSocket | N/A | Dashboard shows new SCHEDULED order in "Jadwal Mendatang" section with date highlighted |
| 6 | **Mitra** | Reviews scheduled order, checks calendar capacity | Manual review | N/A | Calendar view shows pending schedules |
| 7a | **Mitra** | Confirms the schedule | `PATCH /api/v1/mitra/orders/:id/confirm` | Order status → `CONFIRMED`. | Customer notified "Jadwal servis dikonfirmasi untuk [date]" |
| 7b | **Mitra** | Proposes alternative schedule (if full/busy) | `POST /api/v1/mitra/orders/:id/propose-reschedule` | Suggestion stored. Customer receives alternative proposal. | Customer sees "Bengkel mengusulkan jadwal alternatif" with new date options |
| 7c | **Customer** | Accepts or rejects alternative schedule | `POST /api/v1/user/orders/:id/reschedule-response` | If accepted: scheduledAt updated, status → `CONFIRMED`. If rejected: order stays `SCHEDULED` until resolved or cancelled. | Updated accordingly |
| 8 | **System** | Monitor: as scheduled date approaches (e.g., H-1), sends reminder to customer and mitra | Scheduled job/cron | Notification sent | Customer: "Besok jadwal servis Anda di [bengkel]. Jangan lupa!" |
| 9 | **On scheduled day** | Flow continues based on `scheduleType` | — | — | — |
| 9a | **If DROP_OFF**: | Follows DROP-OFF flow from step 5 (customer brings motorcycle) | Same as DROP_OFF | Order status follows DROP_OFF path | Same as DROP_OFF UI |
| 9b | **If PICKUP**: | Follows ANTAR-JEMPUT flow from step 5 (driver assigned for pickup) | Same as ANTAR-JEMPUT | Order status follows ANTAR-JEMPUT path | Same as ANTAR-JEMPUT UI |
| 10 | **System** | If customer doesn't show up by scheduledAt + grace period (e.g., 1 hour), marks as no-show | Scheduled job | Order.status → `CANCELLED` with notes "Customer no-show". StatusHistory added. | Customer notified "Anda tidak hadir sesuai jadwal. Pesanan dibatalkan." |

### Scheduling Conflict Detection (Backend Logic)

```typescript
async function validateSchedule(mitraId: string, scheduledAt: Date, vehicleId: string): Promise<void> {
  // 1. Cannot schedule in the past
  if (scheduledAt <= new Date()) throw new Error('Jadwal harus di masa depan.');
  
  // 2. Same vehicle cannot have overlapping scheduled orders
  const conflictingVehicle = await prisma.order.findFirst({
    where: {
      vehicleId,
      status: { in: ['SCHEDULED', 'CONFIRMED'] },
      scheduledAt: {
        gte: new Date(scheduledAt.getTime() - 2 * 60 * 60 * 1000), // 2h before
        lte: new Date(scheduledAt.getTime() + 2 * 60 * 60 * 1000), // 2h after
      },
    },
  });
  if (conflictingVehicle) throw new Error('Kendaraan sudah memiliki jadwal di waktu yang berdekatan.');
  
  // 3. Mitra capacity check: count confirmed orders at that time slot
  const slotStart = new Date(scheduledAt.getTime() - 60 * 60 * 1000);
  const slotEnd = new Date(scheduledAt.getTime() + 60 * 60 * 1000);
  const scheduledCount = await prisma.order.count({
    where: {
      mitraId,
      status: { in: ['SCHEDULED', 'CONFIRMED'] },
      scheduledAt: { gte: slotStart, lte: slotEnd },
    },
  });
  
  const mitra = await prisma.mitra.findUnique({ where: { id: mitraId } });
  if (scheduledCount >= mitra!.maxCapacity) {
    throw new Error(`Bengkel penuh di jam tersebut (kapasitas: ${mitra!.maxCapacity}). Pilih waktu lain.`);
  }
}
```

**SCHEDULE Status Sequence:**
`PENDING → SCHEDULED → CONFIRMED → [then follows DROP_OFF or ANTAR_JEMPUT path from CONFIRMED]`

---

## 5. Workshop Internal Process (Proses Bisnis Bengkel)

### 5.1 Overview Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                    WORKSHOP INTERNAL PROCESS                     │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────┐    ┌──────────┐    ┌──────────┐    ┌───────────┐  │
│  │ MITRA   │    │ MITRA    │    │ MECHANIC │    │ MITRA     │  │
│  │ Review  │───►│ Inspect  │───►│ Execute  │───►│ Verify &  │  │
│  │ Order   │    │ & Photo  │    │ Jobs     │    │ Complete  │  │
│  └─────────┘    └──────────┘    └──────────┘    └───────────┘  │
│       │              │               │                │         │
│       ▼              ▼               ▼                ▼         │
│  RECEIVED_       INSPECTING     IN_PROGRESS       COMPLETED     │
│  BY_MITRA                                                        │
│                                                                  │
│  ◄── APPROVAL CYCLE (can interrupt at INSPECTING) ──►           │
│       │                                                          │
│       └── WAITING_APPROVAL ──► INSPECTING or IN_PROGRESS         │
└─────────────────────────────────────────────────────────────────┘
```

### 5.2 Step-by-Step Workshop Process

#### Phase 1: Order Reception (Penerimaan Order)

| # | Actor | Action | System Impact |
|---|-------|--------|---------------|
| 1 | **Mitra** | Dashboard shows incoming orders grouped by status: PENDING, SCHEDULED, CONFIRMED, AT_MITRA | `GET /api/v1/mitra/orders?status=...` |
| 2 | **Mitra** | Opens order detail, reviews: customer info, motorcycle info, selected services, complaint, customer location | `GET /api/v1/mitra/orders/:id` |
| 3 | **Mitra** | Confirms order (for DROP_OFF/SCHEDULE) or waits for physical arrival | `PATCH /api/v1/mitra/orders/:id/confirm` |
| 4 | **Mitra** | When motorcycle physically arrives (either customer drops off or driver delivers), confirms receipt | `POST /api/v1/mitra/orders/:id/confirm-receipt` |

#### Phase 2: Inspection (Inspeksi & Dokumentasi Awal)

| # | Actor | Action | System Impact |
|---|-------|--------|---------------|
| 5 | **Mitra** | Takes BEFORE photos: (a) odometer reading, (b) overall motorcycle condition — front, rear, both sides, (c) specific areas related to complaint, (d) any pre-existing damage for protection | `POST /api/v1/mitra/orders/:id/photos` (type=BEFORE, multiple) |
| 6 | **Mitra** | Performs technical inspection based on complaint and selected services | Physical work |
| 7 | **Mitra** | Inputs diagnosis findings: what was found, root cause, recommended actions | `PATCH /api/v1/mitra/orders/:id/diagnose` |
| 8 | **Mitra** | Sets order to INSPECTING status | `PATCH /api/v1/mitra/orders/:id/status` (status=INSPECTING) |
| 9a | **Mitra** | If all issues covered by originally selected services → proceeds directly to Phase 3 | Status → IN_PROGRESS |
| 9b | **Mitra** | If additional services/parts needed → creates Approval requests (see Section 6) | Status → WAITING_APPROVAL |

#### Phase 3: Work Execution (Pengerjaan oleh Mekanik)

| # | Actor | Action | System Impact |
|---|-------|--------|---------------|
| 10 | **Mitra** | Reviews available mechanics and their current workload | `GET /api/v1/mitra/mechanics?status=AVAILABLE` |
| 11 | **Mitra** | Assigns mechanic(s) to each OrderItem by creating Jobs | `POST /api/v1/mitra/orders/:id/jobs` |
| 12 | **Mitra** | Sets order to IN_PROGRESS | `PATCH /api/v1/mitra/orders/:id/status` (status=IN_PROGRESS) |
| 13 | **Mechanic** | Views assigned jobs on mechanic dashboard | `GET /api/v1/mechanic/jobs` |
| 14 | **Mechanic** | Starts a job: opens job detail, sees task description, required parts, service procedure | `PATCH /api/v1/mechanic/jobs/:id/start` (Job.TODO → IN_PROGRESS) |
| 15 | **Mechanic** | Executes the physical work | Physical work |
| 16 | **Mechanic** | Marks job complete, optionally adds notes (e.g., "Oli lama sangat kental", "Busi sudah aus parah") | `PATCH /api/v1/mechanic/jobs/:id/complete` (Job.IN_PROGRESS → DONE) |
| 17 | **Mechanic** | Moves to next assigned job, repeats steps 14-16 | Same as above |
| 18 | **Mitra** | Monitors job progress. Dashboard shows: Job completion percentage, which mechanic is doing what | `GET /api/v1/mitra/orders/:id/jobs` |

#### Phase 4: Completion & Handover (Penyelesaian & Serah Terima)

| # | Actor | Action | System Impact |
|---|-------|--------|---------------|
| 19 | **Mitra** | Verifies ALL jobs for the order are DONE | System check: count of DONE jobs == total jobs |
| 20 | **Mitra** | Takes AFTER photos: (a) completed/replaced parts, (b) old parts removed (as evidence), (c) final condition of motorcycle, (d) odometer reading | `POST /api/v1/mitra/orders/:id/photos` (type=AFTER) |
| 21 | **Mitra** | Marks order as COMPLETED | `PATCH /api/v1/mitra/orders/:id/status` (status=COMPLETED) |
| 22 | **Mitra** | For DROP_OFF: marks READY_FOR_PICKUP, notifies customer. For PICKUP_DELIVERY: assigns return driver, status → DELIVERING | Respective API calls |

### 5.3 Mitra Dashboard View (Order Detail Page)

```
┌─────────────────────────────────────────────────────────────────┐
│  OTC-00123 — Honda Vario 150 (B 1234 XYZ)                      │
│  Status: IN_PROGRESS                                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─ INFO PELANGGAN ──────────────────────────────────────────┐  │
│  │ Nama: Budi Santoso                                         │  │
│  │ Telepon: 08123456789                                       │  │
│  │ Keluhan: Mesin brebet saat gas, suara kasar dari mesin     │  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                  │
│  ┌─ DIAGNOSIS ───────────────────────────────────────────────┐  │
│  │ Busi aus, oli mesin kotor, filter udara kotor              │  │
│  │ [Edit Diagnosis]                                           │  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                  │
│  ┌─ FOTO DOKUMENTASI ────────────────────────────────────────┐  │
│  │ [SEBELUM] [SEBELUM] [SEBELUM]    [+ Tambah Foto]          │  │
│  │ [SESUDAH] [SESUDAH]              [+ Tambah Foto]          │  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                  │
│  ┌─ DAFTAR PEKERJAAN ────────────────────────────────────────┐  │
│  │ ┌─────────────────────────────────────────────────────┐    │  │
│  │ │ Ganti Oli Mesin          │ Mekanik: Andi            │    │  │
│  │ │ Rp 75.000                │ Status: ✅ DONE          │    │  │
│  │ └─────────────────────────────────────────────────────┘    │  │
│  │ ┌─────────────────────────────────────────────────────┐    │  │
│  │ │ Ganti Busi               │ Mekanik: Andi            │    │  │
│  │ │ Rp 45.000                │ Status: 🔄 IN_PROGRESS   │    │  │
│  │ └─────────────────────────────────────────────────────┘    │  │
│  │ ┌─────────────────────────────────────────────────────┐    │  │
│  │ │ General Checkup          │ Mekanik: Budi            │    │  │
│  │ │ Rp 50.000                │ Status: ⏳ TODO          │    │  │
│  │ └─────────────────────────────────────────────────────┘    │  │
│  │                                          [+ Tambah Servis] │  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                  │
│  ┌─ APPROVAL ────────────────────────────────────────────────┐  │
│  │ ┌─────────────────────────────────────────────────────┐    │  │
│  │ │ Ganti Kampas Rem Depan  │ Rp 120.000                │    │  │
│  │ │ Status: ⏳ PENDING        │ [Foto Bukti]             │    │  │
│  │ └─────────────────────────────────────────────────────┘    │  │
│  │                                          [+ Tambah Approval]│  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                  │
│  ┌─ ACTIONS ─────────────────────────────────────────────────┐  │
│  │ [Mulai Servis]  [Tunda]  [Selesaikan Servis]              │  │
│  └────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

### 5.4 Job Lifecycle (Mechanic View)

```
┌──────────┐     ┌──────────┐     ┌──────────┐
│   TODO   │────►│IN_PROGRESS│────►│   DONE   │
└──────────┘     └──────────┘     └──────────┘
     │                │                │
     │                │                │
  Mechanic        Mechanic         Mechanic
  sees new        starts work      marks done
  assignment      (timer starts)   (timer stops)
                                  Mitra notified
```

**Mechanic Dashboard:**
- Column 1: TODO jobs (awaiting, with priority)
- Column 2: IN_PROGRESS jobs (currently working)
- Column 3: DONE today (completed, for reference)

---

## 6. Approval & Transparency Workflow

### 6.1 Design Philosophy

> "Setiap pekerjaan bengkel perlu ada dokumentasi untuk transparansi"
> "Misal user memilih general checkup, dan harus ada yang ditambah untuk layanan servisnya, itu harus disetujui oleh customernya"

**Core Principles:**
1. No work beyond what customer selected can proceed without explicit approval
2. Every additional service request must include photo evidence of the issue
3. Every additional service request must include a clear description and fixed price
4. Customer can approve or reject individual items with reason
5. BEFORE and AFTER photos are mandatory at specific stages
6. Customer has full visibility into what's happening at every stage

### 6.2 Photo Documentation Requirements

| Stage | Photo Type | Required By | Mandatory? | Description |
|-------|-----------|-------------|------------|-------------|
| Pickup | `PICKUP` | Driver | Yes | Motorcycle condition at pickup time |
| Reception | `BEFORE` | Mitra | Yes | Odometer, body condition, complaint areas |
| Issue Found | `ISSUE` | Mitra | Yes (per approval) | Photo evidence of each issue requiring extra service |
| Work Complete | `AFTER` | Mitra | Yes | Completed work, old parts, final condition |
| Delivery | `DELIVERY` | Driver | Yes | Motorcycle condition at delivery |

### 6.3 Approval Flow Detail

```
┌─────────────────────────────────────────────────────────────────┐
│                      APPROVAL CYCLE                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────┐     ┌──────────────┐     ┌──────────────────┐    │
│  │ MITRA    │     │   SYSTEM     │     │    CUSTOMER      │    │
│  │          │     │              │     │                  │    │
│  │ 1. Finds │     │              │     │                  │    │
│  │ issue    │     │              │     │                  │    │
│  │          │     │              │     │                  │    │
│  │ 2. Takes │     │              │     │                  │    │
│  │ ISSUE    │     │              │     │                  │    │
│  │ photo    │     │              │     │                  │    │
│  │          │     │              │     │                  │    │
│  │ 3. Creates│────►│ 4. Sets      │────►│ 5. Receives      │    │
│  │ Approval │     │ WAITING_     │     │ notification     │    │
│  │ record   │     │ APPROVAL     │     │                  │    │
│  │          │     │              │     │ 6. Reviews:      │    │
│  │          │     │              │     │ - Issue photo    │    │
│  │          │     │              │     │ - Description    │    │
│  │          │     │              │     │ - Price          │    │
│  │          │     │              │     │                  │    │
│  │          │     │              │     │ 7. Decides:      │    │
│  │          │     │              │◄────│ SETUJU / TOLAK   │    │
│  │          │     │              │     │                  │    │
│  │ 8. Sees  │◄────│ 9. Updates   │     │                  │    │
│  │ result   │     │ Approval +   │     │                  │    │
│  │          │     │ Order status │     │                  │    │
│  │          │     │              │     │                  │    │
│  │  If APPR:│     │              │     │                  │    │
│  │ Proceed  │     │              │     │                  │    │
│  │ to work  │     │              │     │                  │    │
│  │          │     │              │     │                  │    │
│  │  If REJ: │     │              │     │                  │    │
│  │ Adjust   │     │              │     │                  │    │
│  │ or skip  │     │              │     │                  │    │
│  └──────────┘     └──────────────┘     └──────────────────┘    │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 6.4 Approval Record Structure

Each approval request contains:

```typescript
interface Approval {
  id: string;
  orderId: string;
  orderItemId: string;       // The OrderItem this approval is for
  title: string;              // "Ganti Kampas Rem Depan"
  description: string;        // "Kampas rem depan sudah aus 90%, perlu segera diganti demi keamanan"
  additionalPrice: number;    // 120000
  beforePhotoId: string;      // Reference to the ISSUE photo showing the problem
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  rejectionReason?: string;   // Customer reason if rejected
  createdAt: DateTime;
  respondedAt?: DateTime;
}
```

### 6.5 Customer Approval Screen (What Customer Sees)

```
┌─────────────────────────────────────────────────────────────────┐
│  OTC-00123 — Honda Vario 150                                    │
│  Status: MENUNGGU PERSETUJUAN ANDA                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Bengkel [Nama Bengkel] mengajukan tambahan servis:             │
│                                                                  │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │ 📋 PERMINTAAN PERSETUJUAN #1                              │    │
│  │                                                            │    │
│  │ Servis: Ganti Kampas Rem Depan                            │    │
│  │ Harga Tambahan: Rp 120.000                                │    │
│  │                                                            │    │
│  │ Alasan Mekanik:                                           │    │
│  │ "Kampas rem depan sudah aus 90%, ketebalan tinggal 1mm.   │    │
│  │  Perlu segera diganti demi keamanan berkendara."           │    │
│  │                                                            │    │
│  │ ┌──────────────────┐                                      │    │
│  │ │  [FOTO BUKTI]    │  ← Photo of worn brake pads          │    │
│  │ │  Kampas rem aus  │                                      │    │
│  │ └──────────────────┘                                      │    │
│  │                                                            │    │
│  │ [✓ SETUJU (Rp 120.000)]   [✗ TOLAK]                       │    │
│  └─────────────────────────────────────────────────────────┘    │
│                                                                  │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │ 📋 PERMINTAAN PERSETUJUAN #2                              │    │
│  │ ...                                                        │    │
│  └─────────────────────────────────────────────────────────┘    │
│                                                                  │
│  ┌─ RINGKASAN BIAYA ────────────────────────────────────────┐   │
│  │ Biaya Awal:          Rp 170.000                           │   │
│  │ Tambahan (jika ACC): Rp 120.000                           │   │
│  │ Total Baru:          Rp 290.000                           │   │
│  └────────────────────────────────────────────────────────────┘   │
│                                                                  │
│  [SETUJUI SEMUA]  [TOLAK SEMUA]                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 6.6 Edge Cases & Rules

| Scenario | System Behavior |
|----------|-----------------|
| Customer doesn't respond to approval within 24h | System sends reminder at 12h and 24h. After 48h, mitra can proceed with original items only (extras auto-rejected) |
| Customer approves some, rejects others | Only approved items' OrderItems remain, rejected ones deleted. Order returns to IN_PROGRESS |
| Mitra finds MORE issues after approval | Creates new Approval requests. Order returns to WAITING_APPROVAL briefly until resolved |
| Mitra tries to start work without mandatory BEFORE photos | System rejects status change. Error: "Foto SEBELUM wajib diupload sebelum memulai pengerjaan" |
| Mitra tries to mark COMPLETED without mandatory AFTER photos | System rejects. Error: "Foto SESUDAH wajib diupload sebelum menyelesaikan order" |

---

## 7. Driver Module Design

### 7.1 Current State vs Target State

| Aspect | Current | Target |
|--------|---------|--------|
| Driver Auth | Shares `/api/v1/user/auth/login`; must know to use DRIVER role | Dedicated `/api/v1/driver/auth/login` with proper role check |
| Dashboard | Placeholder with basic status buttons | Full task board with pickup/delivery phases, photo upload, navigation |
| Task Visibility | Filters from all orders by status | Only shows assigned orders with clear status grouping |
| Status Updates | Four buttons with hardcoded statuses | Full transition logic with guard validations |
| Photo Upload | None | Integrated pickup/delivery photo capture |
| Availability | Not tracked | Driver can set ONLINE/OFFLINE status |

### 7.2 Driver Role Separation

**IMPORTANT**: Currently, both mechanics and drivers use the `DRIVER` role. This is confusing. **RECOMMENDATION**: Add a `MECHANIC` role.

| Role | Purpose | managedByMitraId | API Prefix |
|------|---------|------------------|------------|
| `DRIVER` | Pickup/delivery personnel | Optional (independent drivers) | `/api/v1/driver` |
| `MECHANIC` | Workshop mechanics | Required (belongs to mitra) | `/api/v1/mechanic` |

Existing users with role=DRIVER and managedByMitraId set should be migrated to MECHANIC role.

### 7.3 Driver Flow (Complete)

```
┌─────────────────────────────────────────────────────────────────┐
│                     DRIVER COMPLETE FLOW                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  1. LOGIN ──► 2. DASHBOARD ──► 3. ACCEPT TASK ──►               │
│                                                                  │
│  4. NAVIGATE TO CUSTOMER ──► 5. ARRIVE AT PICKUP ──►            │
│                                                                  │
│  6. TAKE PICKUP PHOTO ──► 7. CONFIRM PICKUP ──►                 │
│                                                                  │
│  8. DELIVER TO WORKSHOP ──► 9. CONFIRM AT MITRA ──►             │
│                                                                  │
│  [WORKSHOP DOES SERVICE ...]                                     │
│                                                                  │
│  10. RECEIVE DELIVERY TASK ──► 11. ACCEPT ──►                   │
│                                                                  │
│  12. PICK UP FROM WORKSHOP ──► 13. DELIVER TO CUSTOMER ──►      │
│                                                                  │
│  14. TAKE DELIVERY PHOTO ──► 15. CONFIRM DELIVERY ──►           │
│                                                                  │
│  16. TASK COMPLETE                                               │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 7.4 Driver Dashboard Design

```
┌─────────────────────────────────────────────────────────────────┐
│  PANEL PETUGAS LAPANGAN                                         │
│  Status: 🟢 ONLINE   [OFFLINE]                                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌── TAHAP 1: PENJEMPUTAN ──────────────────────────────────┐   │
│  │ ┌──────────────────────────────────────────────────────┐  │   │
│  │ │ OTC-00123  │ B 1234 XYZ  │ Honda Vario              │  │   │
│  │ │ Pelanggan: Budi Santoso                              │  │   │
│  │ │ Alamat: Jl. Merdeka No. 10, Kos Biru                 │  │   │
│  │ │                                                      │  │   │
│  │ │ [📞 Telp] [🗺️ Navigasi] [📸 Foto]                    │  │   │
│  │ │ [✓ SUDAH DI LOKASI PENJEMPUTAN]                      │  │   │
│  │ └──────────────────────────────────────────────────────┘  │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  ┌── TAHAP 2: PROSES DI BENGKEL ───────────────────────────┐   │
│  │ OTC-00123 — B 1234 XYZ — Sedang Diservis                 │   │
│  │ OTC-00124 — B 5678 ABC — Menunggu ACC Customer           │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  ┌── TAHAP 3: PENGANTARAN ─────────────────────────────────┐   │
│  │ ┌──────────────────────────────────────────────────────┐  │   │
│  │ │ OTC-00120  │ B 9999 ZZ  │ Yamaha NMAX               │  │   │
│  │ │ Tujuan: Jl. Sudirman No. 5, Apartemen Tower A        │  │   │
│  │ │                                                      │  │   │
│  │ │ [📞 Telp] [🗺️ Navigasi] [📸 Foto]                    │  │   │
│  │ │ [🚀 MULAI ANTAR]                                     │  │   │
│  │ └──────────────────────────────────────────────────────┘  │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  ┌── RIWAYAT HARI INI ──────────────────────────────────────┐   │
│  │ OTC-00118 — Selesai 09:30                                 │   │
│  │ OTC-00119 — Selesai 08:15                                 │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 7.5 Driver Status Update Rules

| Driver Action | Current Status | Next Status | Photo Required? | Condition |
|---------------|---------------|-------------|-----------------|-----------|
| "Saya menuju lokasi" | DRIVER_ASSIGNED | DRIVER_TO_PICKUP | No | — |
| "Saya sudah di lokasi" | DRIVER_TO_PICKUP | ARRIVED_AT_PICKUP | No | — |
| "Motor sudah dijemput" | ARRIVED_AT_PICKUP | PICKED_UP | Yes (PICKUP) | Photo must be uploaded first |
| "Motor tiba di bengkel" | PICKED_UP | AT_MITRA | No | — |
| "Mulai antar" | COMPLETED (return assigned) | DELIVERING | No | Return driver assigned |
| "Motor diterima customer" | DELIVERING | FINISHED | Yes (DELIVERY) | Photo must be uploaded first |

---

## 8. Schema Additions Needed

### 8.1 New Enums

```prisma
// ADD to existing ServiceType enum:
enum ServiceType {
  PICKUP_DELIVERY
  DROP_OFF      // NEW
  SCHEDULE      // NEW
  ON_SITE       // KEEP existing
}

// ADD new enum:
enum JobStatus {
  TODO
  IN_PROGRESS
  DONE
}

// ADD new enum:
enum ApprovalStatus {
  PENDING
  APPROVED
  REJECTED
}

// ADD new enum:
enum PhotoType {
  BEFORE      // Pre-service inspection photos
  AFTER       // Post-service completion photos
  ISSUE       // Evidence of issues requiring additional service
  PICKUP      // Driver pickup evidence
  DELIVERY    // Driver delivery evidence
}

// ADD new enum:
enum DriverStatus {
  ONLINE
  OFFLINE
  BUSY
}

// ADD new enum:
enum NotificationType {
  STATUS_UPDATE
  APPROVAL_REQUEST
  APPROVAL_RESPONSE
  DRIVER_ASSIGNED
  SCHEDULE_REMINDER
  PAYMENT_CONFIRMATION
}
```

### 8.2 Update Existing OrderStatus enum

```prisma
// EXTEND existing OrderStatus enum with NEW values:
enum OrderStatus {
  // Existing (KEEP ALL)
  PENDING
  DRIVER_ASSIGNED
  ARRIVED_AT_PICKUP
  AT_MITRA
  RECEIVED_BY_MITRA
  WAITING_APPROVAL
  IN_PROGRESS
  COMPLETED
  DELIVERING
  FINISHED
  CANCELLED
  
  // NEW values:
  SCHEDULED
  CONFIRMED
  DRIVER_TO_PICKUP
  PICKED_UP
  INSPECTING
  READY_FOR_PICKUP
}
```

### 8.3 Add Role for Mechanics

```prisma
// EXTEND existing Role enum:
enum Role {
  CUSTOMER
  ADMIN
  DRIVER
  MITRA
  MECHANIC   // NEW - workshop mechanics (currently conflated with DRIVER)
}
```

### 8.4 New Models

```prisma
// NEW: Job tracks mechanic assignments to individual OrderItems
model Job {
  id            String    @id @default(uuid())
  orderId       String
  orderItemId   String
  mechanicId    String
  status        JobStatus @default(TODO)
  notes         String?
  startedAt     DateTime?
  completedAt   DateTime?
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  order         Order     @relation(fields: [orderId], references: [id])
  orderItem     OrderItem @relation(fields: [orderItemId], references: [id])
  mechanic      User      @relation(fields: [mechanicId], references: [id])
}

// NEW: OrderPhoto for documentation at each stage
model OrderPhoto {
  id            String    @id @default(uuid())
  orderId       String
  type          PhotoType
  photoUrl      String
  notes         String?
  uploadedBy    Role      // MITRA, DRIVER
  uploadedById  String    // userId of uploader
  createdAt     DateTime  @default(now())

  order         Order     @relation(fields: [orderId], references: [id])
  approvals     Approval[] // ISSUE photos can be linked to approvals
}

// NEW: Formal Approval tracking (replaces simplistic isApproved on OrderItem)
model Approval {
  id              String         @id @default(uuid())
  orderId         String
  orderItemId     String?        // The OrderItem this approval is for (nullable if pre-item creation)
  title           String
  description     String
  additionalPrice Float
  beforePhotoId   String?        // Reference to ISSUE photo
  status          ApprovalStatus @default(PENDING)
  rejectionReason String?
  createdAt       DateTime       @default(now())
  respondedAt     DateTime?

  order           Order          @relation(fields: [orderId], references: [id])
  orderItem       OrderItem?     @relation(fields: [orderItemId], references: [id])
  beforePhoto     OrderPhoto?    @relation(fields: [beforePhotoId], references: [id])
}

// NEW: Driver availability tracking (extends User for DRIVER role)
model DriverProfile {
  id            String       @id @default(uuid())
  userId        String       @unique
  status        DriverStatus @default(OFFLINE)
  vehicleType   String?      // "MOTOR", "MOBIL_PICKUP"
  plateNumber   String?
  currentLat    Float?
  currentLng    Float?
  lastActiveAt  DateTime?
  createdAt     DateTime     @default(now())
  updatedAt     DateTime     @updatedAt

  user          User         @relation(fields: [userId], references: [id])
}

// NEW: Notification table
model Notification {
  id            String           @id @default(uuid())
  userId        String
  orderId       String?
  type          NotificationType
  title         String
  message       String
  isRead        Boolean          @default(false)
  createdAt     DateTime         @default(now())

  user          User             @relation(fields: [userId], references: [id])
  order         Order?           @relation(fields: [orderId], references: [id])
}
```

### 8.5 New Fields on Existing Models

```prisma
// ADD to Order model:
model Order {
  // ... existing fields ...
  
  scheduledAt       DateTime?      // NEW: for SCHEDULE service type
  scheduleType      ServiceType?   // NEW: DROP_OFF or PICKUP_DELIVERY for scheduled orders
  scheduleNotes     String?        // NEW: customer notes for scheduling
  
  // ... existing relations plus NEW:
  jobs              Job[]          // NEW: mechanic jobs for this order
  photos            OrderPhoto[]   // NEW: documentation photos
  approvals         Approval[]     // NEW: approval requests
}

// ADD to User model (for driver availability):
model User {
  // ... existing fields ...
  
  driverProfile     DriverProfile? // NEW: for DRIVER role
  mechanicJobs      Job[]          // NEW: jobs assigned to this mechanic
}

// ADD to Mitra model:
model Mitra {
  // ... existing fields ...
  
  operatingHours    String?        // NEW: JSON string "{"mon":{"open":"08:00","close":"17:00"},...}"
}
```

### 8.6 Summary of All Schema Changes

| Change Type | Item | Purpose |
|-------------|------|---------|
| New Model | `Job` | Track mechanic work on individual order items |
| New Model | `OrderPhoto` | Documentation photos at each service stage |
| New Model | `Approval` | Formal approval tracking with status, photo evidence |
| New Model | `DriverProfile` | Driver availability, vehicle, location tracking |
| New Model | `Notification` | In-app notification system |
| New Enum | `JobStatus` | TODO, IN_PROGRESS, DONE |
| New Enum | `ApprovalStatus` | PENDING, APPROVED, REJECTED |
| New Enum | `PhotoType` | BEFORE, AFTER, ISSUE, PICKUP, DELIVERY |
| New Enum | `DriverStatus` | ONLINE, OFFLINE, BUSY |
| New Enum | `NotificationType` | Various notification categories |
| New Enum Value | `Role.MECHANIC` | Separate mechanic role from driver |
| New Enum Values | `OrderStatus.*` | SCHEDULED, CONFIRMED, DRIVER_TO_PICKUP, PICKED_UP, INSPECTING, READY_FOR_PICKUP |
| New Enum Values | `ServiceType.*` | DROP_OFF, SCHEDULE |
| New Field (Order) | `scheduledAt` | Schedule date/time |
| New Field (Order) | `scheduleType` | Sub-type for scheduled orders |
| New Field (Order) | `scheduleNotes` | Scheduling notes |
| New Field (Mitra) | `operatingHours` | Workshop operating hours for schedule validation |

---

## 9. New API Endpoints Needed

### 9.1 Driver Routes (`/api/v1/driver`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `POST` | `/auth/login` | Public | Driver login (returns JWT with role=DRIVER) |
| `GET` | `/profile` | DRIVER | Get driver profile + availability status |
| `PATCH` | `/profile/status` | DRIVER | Set ONLINE/OFFLINE status |
| `PATCH` | `/profile/location` | DRIVER | Update current GPS coordinates |
| `GET` | `/orders` | DRIVER | List all orders assigned to this driver (active only) |
| `GET` | `/orders/:id` | DRIVER | Get order detail with customer info, addresses |
| `POST` | `/orders/:id/accept` | DRIVER | Accept assigned pickup/delivery task |
| `PATCH` | `/orders/:id/status` | DRIVER | Update order status (driver transitions only) |
| `POST` | `/orders/:id/photos` | DRIVER | Upload PICKUP or DELIVERY photo |
| `GET` | `/history` | DRIVER | Completed delivery history |

### 9.2 Mechanic Routes (`/api/v1/mechanic`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `POST` | `/auth/login` | Public | Mechanic login |
| `GET` | `/jobs` | MECHANIC | List jobs assigned to this mechanic |
| `GET` | `/jobs/:id` | MECHANIC | Get job detail with order context |
| `PATCH` | `/jobs/:id/start` | MECHANIC | Start a job (TODO → IN_PROGRESS) |
| `PATCH` | `/jobs/:id/complete` | MECHANIC | Complete a job (IN_PROGRESS → DONE), optional notes |
| `GET` | `/jobs/history` | MECHANIC | Completed job history |

### 9.3 Enhanced Mitra Routes (`/api/v1/mitra`) — Additions

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `PATCH` | `/orders/:id/confirm` | MITRA | Confirm order/schedule acceptance |
| `POST` | `/orders/:id/confirm-receipt` | MITRA | Confirm physical motorcycle receipt (already exists, keep) |
| `POST` | `/orders/:id/photos` | MITRA | Upload BEFORE, AFTER, or ISSUE photos |
| `DELETE` | `/orders/:id/photos/:photoId` | MITRA | Delete a photo |
| `POST` | `/orders/:id/approvals` | MITRA | Create approval request for additional service |
| `PATCH` | `/orders/:id/approvals/:approvalId` | MITRA | Update an approval request |
| `POST` | `/orders/:id/jobs` | MITRA | Create jobs — assign mechanics to OrderItems |
| `PATCH` | `/orders/:id/jobs/:jobId` | MITRA | Reassign mechanic or update job |
| `GET` | `/orders/:id/jobs` | MITRA | List all jobs for an order with mechanic details |
| `POST` | `/orders/:id/assign-driver` | MITRA | Assign driver for pickup or return delivery |
| `GET` | `/orders/:id/photos` | MITRA | Get all photos for an order |
| `POST` | `/orders/:id/propose-reschedule` | MITRA | Propose alternative schedule time |
| `GET` | `/schedule` | MITRA | Calendar view of scheduled orders |
| `GET` | `/schedule/:date` | MITRA | Orders for specific date |
| `GET` | `/drivers` | MITRA | List available drivers (for assignment) |
| `GET` | `/mechanics/available` | MITRA | List mechanics with current workload |
| `PATCH` | `/mechanics/:id/status` | MITRA | Set mechanic availability |

### 9.4 Enhanced Customer Routes (`/api/v1/user`) — Additions

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/orders/:id/approvals` | CUSTOMER | View all pending approval requests for an order |
| `POST` | `/orders/:id/approvals/:approvalId/respond` | CUSTOMER | Approve or reject an approval request |
| `GET` | `/orders/:id/photos` | CUSTOMER | View all photos for an order (BEFORE, AFTER, ISSUE) |
| `POST` | `/orders/:id/reschedule-response` | CUSTOMER | Accept/reject proposed reschedule |
| `POST` | `/orders/:id/pay` | CUSTOMER | Record payment (cash or transfer confirmation) |
| `GET` | `/notifications` | CUSTOMER/MITRA/DRIVER | Get notifications for current user |
| `PATCH` | `/notifications/:id/read` | CUSTOMER/MITRA/DRIVER | Mark notification as read |
| `PATCH` | `/notifications/read-all` | CUSTOMER/MITRA/DRIVER | Mark all notifications as read |

### 9.5 Enhanced Admin Routes (`/api/v1/admin`) — Additions

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `POST` | `/drivers` | ADMIN | Create driver (already exists, keep) |
| `GET` | `/drivers/:id` | ADMIN | Get driver detail with profile |
| `PATCH` | `/drivers/:id` | ADMIN | Update driver info |
| `POST` | `/mechanics` | ADMIN | Create mechanic user |
| `GET` | `/mechanics` | ADMIN | List all mechanics |
| `GET` | `/schedule` | ADMIN | View all scheduled orders |
| `PATCH` | `/orders/:id/cancel` | ADMIN | Force-cancel any order with reason |

### 9.6 Notification Routes (`/api/v1/notifications`) — Shared

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/` | Any authenticated | Get user's notifications (paginated) |
| `GET` | `/unread-count` | Any authenticated | Count of unread notifications |
| `PATCH` | `/:id/read` | Any authenticated | Mark one as read |
| `PATCH` | `/read-all` | Any authenticated | Mark all as read |

---

## 10. Synchronization Design (How Mitra, Mechanic, and Driver Stay in Sync)

### 10.1 Notification Trigger Matrix

| Event | Who Gets Notified | Notification Type | Message Template |
|-------|-------------------|-------------------|------------------|
| Order created | Mitra | `STATUS_UPDATE` | "Pesanan baru #{ticketId} dari {customerName}" |
| Order confirmed | Customer | `STATUS_UPDATE` | "Pesanan #{ticketId} dikonfirmasi oleh {mitraName}" |
| Driver assigned | Customer, Driver | `DRIVER_ASSIGNED` | Customer: "{driverName} akan menjemput motor Anda" / Driver: "Anda ditugaskan untuk order #{ticketId}" |
| Driver en route | Customer | `STATUS_UPDATE` | "{driverName} sedang menuju lokasi Anda" |
| Driver arrived | Customer | `STATUS_UPDATE` | "{driverName} sudah di lokasi penjemputan" |
| Motorcycle picked up | Customer | `STATUS_UPDATE` | "Motor Anda sudah dijemput dan dalam perjalanan ke bengkel" |
| Motorcycle at mitra | Customer, Mitra | `STATUS_UPDATE` | Customer: "Motor tiba di {mitraName}" / Mitra: "Motor #{ticketId} tiba, siap diterima" |
| Mitra confirms receipt | Customer | `STATUS_UPDATE` | "{mitraName} telah menerima motor Anda" |
| Inspection started | Customer | `STATUS_UPDATE` | "Bengkel sedang memeriksa motor Anda" |
| Approval requested | Customer | `APPROVAL_REQUEST` | "{mitraName} mengajukan {count} tambahan servis. Mohon review." |
| All approvals resolved | Mitra | `STATUS_UPDATE` | "Customer telah merespon semua permintaan persetujuan untuk #{ticketId}" |
| Job assigned to mechanic | Mechanic | `STATUS_UPDATE` | "Anda ditugaskan: {serviceName} untuk #{ticketId}" |
| All jobs DONE | Mitra | `STATUS_UPDATE` | "Semua pekerjaan selesai untuk #{ticketId}. Siap diperiksa." |
| Order completed | Customer | `STATUS_UPDATE` | "Servis motor Anda sudah selesai!" |
| Ready for pickup | Customer | `STATUS_UPDATE` | "Motor Anda siap diambil di {mitraName}" |
| Return driver assigned | Driver | `STATUS_UPDATE` | "Anda ditugaskan mengantar #{ticketId} kembali ke customer" |
| Driver delivering | Customer | `STATUS_UPDATE` | "{driverName} sedang mengantar motor Anda" |
| Order finished | Customer | `STATUS_UPDATE` | "Servis selesai! Terima kasih telah menggunakan OtoCare" |
| Schedule reminder (H-1) | Customer, Mitra | `SCHEDULE_REMINDER` | Customer: "Besok jadwal servis Anda di {mitraName}" / Mitra: "Besok ada {count} jadwal servis" |

### 10.2 Real-time Sync Strategy

For MVP, use **polling-based** approach (simple, no infrastructure overhead):

```
┌─────────────────────────────────────────────────────────────────┐
│                     POLLING STRATEGY                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Frontend polls every 15-30 seconds:                            │
│                                                                  │
│  Customer:  GET /api/v1/user/orders/:id  (check status change)  │
│  Mitra:     GET /api/v1/mitra/orders?status=active              │
│             GET /api/v1/mitra/orders/:id/jobs                   │
│  Driver:    GET /api/v1/driver/orders                           │
│  Mechanic:  GET /api/v1/mechanic/jobs                           │
│                                                                  │
│  Future (post-MVP): WebSocket upgrade for real-time push        │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 10.3 Synchronization Rules

**Rule 1: Job Completion Gates Order Status**
- Order can only transition `IN_PROGRESS → COMPLETED` when ALL jobs are `DONE`
- Backend check: `jobs.every(j => j.status === 'DONE')` must be true

**Rule 2: Photo Gates for Status Changes**
- `ARRIVED_AT_PICKUP → PICKED_UP`: Requires PICKUP photo
- `RECEIVED_BY_MITRA → INSPECTING`: Requires at least 1 BEFORE photo
- `IN_PROGRESS → COMPLETED`: Requires at least 1 AFTER photo
- `DELIVERING → FINISHED`: Requires DELIVERY photo

**Rule 3: Approval Gates for Work Start**
- Any OrderItem with `isApproved === false` OR any unresolved `Approval` blocks `INSPECTING → IN_PROGRESS` transition
- Exception: Mitra can proceed with approved items only if they choose to skip rejected ones

**Rule 4: Driver Assignment Gates**
- `CONFIRMED → DRIVER_ASSIGNED`: Requires serviceType === PICKUP_DELIVERY
- `COMPLETED → DELIVERING`: Requires assigning a return driver (can be different from pickup driver)

**Rule 5: Capacity Management**
- Mitra `currentServiceCount` incremented on order creation
- Decremented when status reaches `FINISHED` or `CANCELLED`
- Scheduling validations check `currentServiceCount + scheduledCount <= maxCapacity`

### 10.4 Mechanic-Mitra Synchronization

```
┌──────────┐         ┌──────────┐         ┌──────────┐
│  MITRA   │         │  SYSTEM  │         │ MECHANIC │
└────┬─────┘         └────┬─────┘         └────┬─────┘
     │                     │                    │
     │ 1. Create Jobs      │                    │
     │────────────────────►│                    │
     │                     │ 2. Notify mechanic │
     │                     │───────────────────►│
     │                     │                    │
     │                     │ 3. Start job       │
     │                     │◄───────────────────│
     │                     │                    │
     │ 4. Poll: job status │                    │
     │◄────────────────────│                    │
     │  "IN_PROGRESS"      │                    │
     │                     │                    │
     │                     │ 5. Complete job    │
     │                     │◄───────────────────│
     │                     │                    │
     │ 6. Poll: all DONE?  │                    │
     │◄────────────────────│                    │
     │  "YES - 3/3 DONE"   │                    │
     │                     │                    │
     │ 7. Take AFTER photos│                    │
     │────────────────────►│                    │
     │                     │                    │
     │ 8. Mark COMPLETED   │                    │
     │────────────────────►│                    │
     │                     │ 9. Notify customer │
     │                     │                    │
└─────────────────────────┴────────────────────┘
```

### 10.5 Mitra Daily Operations Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                   MITRA DAILY DASHBOARD                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  📋 Pesanan Baru (Menunggu Konfirmasi)                          │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ OTC-00125 │ Budi │ Vario 150 │ Drop-Off │ [Konfirmasi]   │   │
│  │ OTC-00126 │ Ani  │ Beat      │ Schedule │ [Konfirmasi]   │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  🔍 Menunggu Penerimaan Motor                                   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ OTC-00124 │ Anto │ NMAX │ Driver dlm perjalanan           │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  🔧 Dalam Pengerjaan                                            │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ OTC-00123 │ Budi │ Vario │ 2/3 jobs done │ [Detail]      │   │
│  │ OTC-00122 │ Cici │ Mio   │ Waiting Approval│ [Detail]    │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  ✅ Siap Diambil / Diantar                                      │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ OTC-00121 │ Doni │ PCX │ Siap Pickup │ [Serahkan]        │   │
│  │ OTC-00120 │ Eka  │ Aerox│ Assign Driver│ [Assign]        │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  👨‍🔧 Status Mekanik                                             │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ Andi  │ 🟢 Available │ 2 jobs today                      │   │
│  │ Budi  │ 🔴 Busy      │ Ganti Oli #OTC-00123              │   │
│  │ Cici  │ ⚫ Offline   │ —                                  │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Appendix: Implementation Priority Matrix

| Priority | Module | Rationale |
|----------|--------|-----------|
| **P0** | Schema changes (enums, new models) | Foundation for everything else |
| **P0** | Status transition enforcement | Prevents data corruption |
| **P0** | Job model + mechanic flow | Core workshop process |
| **P0** | OrderPhoto model + photo upload | Transparency requirement |
| **P1** | Approval model + approval flow | Core trust-building feature |
| **P1** | Driver auth + dedicated API routes | Enables antar-jemput flow |
| **P1** | ServiceType DROP_OFF + SCHEDULE | Completes service type coverage |
| **P2** | Notification model + triggers | Improves user experience |
| **P2** | DriverProfile + availability | Driver management |
| **P3** | Scheduling conflict detection | Quality-of-life for mitra |
| **P3** | Calendar view for mitra | Better resource planning |

---

*Design Document — OtoCare Complete Service Workflow*
*Version 1.0 — June 2026*
