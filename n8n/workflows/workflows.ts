// ============================================================================
// SecureStart — n8n Workflow Templates
// Automates reminders, report delivery, and recurring monitoring
// ============================================================================

export const n8nWorkflows = {
  retestReminder: {
    name: "Retest Reminder",
    trigger: "Schedule (cron: 0 9 * * 1)", // Every Monday 9 AM
    nodes: [
      {
        type: "n8n-nodes-base.cron",
        value: { triggerTimes: { item: [{ mode: "everyWeek", hour: 9, minute: 0, weekdays: [1] }] } },
      },
      {
        type: "n8n-nodes-base.httpRequest",
        parameters: {
          url: "{{ $env.APP_URL }}/api/assessments?next_review_date_before={{ $now.plus(30).format('YYYY-MM-DD') }}",
          method: "GET",
        },
      },
      {
        type: "n8n-nodes-base.emailSend",
        parameters: {
          fromEmail: "noreply@manglamtechnicalagency.com",
          toEmail: "{{ $json.contact_email }}",
          subject: "SecureStart — Upcoming Security Review",
          text: "Dear {{ $json.contact_person }},\n\nYour next security review is due on {{ $json.next_review_date }}. Please contact MTA to schedule.\n\nManglam Technical Agency\nUDYAM-RJ-15-0094091",
        },
      },
    ],
  },

  monthlyHealthCheck: {
    name: "Monthly Health Check",
    trigger: "Schedule (cron: 0 10 1 * *)", // 1st of every month at 10 AM
    nodes: [
      {
        type: "n8n-nodes-base.cron",
        value: { triggerTimes: { item: [{ mode: "everyMonth", hour: 10, minute: 0, day: 1 }] } },
      },
      {
        type: "n8n-nodes-base.httpRequest",
        parameters: {
          url: "{{ $env.APP_URL }}/api/reports/generate",
          method: "POST",
          body: { assessmentId: "{{ $json.assessment_id }}", type: "monthly-check" },
        },
      },
      {
        type: "n8n-nodes-base.emailSend",
        parameters: {
          toEmail: "{{ $json.contact_email }}",
          subject: "SecureStart — Monthly Security Check",
          text: "Dear {{ $json.contact_person }},\n\nYour monthly security health check is attached.\n\nManglam Technical Agency\nUDYAM-RJ-15-0094091",
        },
      },
    ],
  },

  overdueRemediation: {
    name: "Overdue Remediation Alert",
    trigger: "Schedule (cron: 0 8 * * 1-5)", // Weekdays at 8 AM
    nodes: [
      {
        type: "n8n-nodes-base.cron",
        value: { triggerTimes: { item: [{ mode: "everyDay", hour: 8, minute: 0 }] } },
      },
      {
        type: "n8n-nodes-base.httpRequest",
        parameters: {
          url: "{{ $env.APP_URL }}/api/remediation?due_date_before={{ $now.format('YYYY-MM-DD') }}&status=open",
          method: "GET",
        },
      },
      {
        type: "n8n-nodes-base.emailSend",
        parameters: {
          toEmail: "{{ $json.contact_email }}",
          subject: "SecureStart — Overdue Remediation Tasks",
          text: "The following remediation tasks are overdue:\n\n{{ $json.tasks }}\n\nPlease review and take action.\n\nManglam Technical Agency",
        },
      },
    ],
  },

  upsellAssessment: {
    name: "Post-Assessment Upsell",
    trigger: "Webhook (assessment.completed)",
    nodes: [
      {
        type: "n8n-nodes-base.webhook",
        parameters: { httpMethod: "POST", path: "upsell-assessment" },
      },
      {
        type: "n8n-nodes-base.if",
        parameters: { conditions: { string: [{ value1: "{{ $json.overall_posture }}", operation: "equal", value2: "red" }] } },
      },
      {
        type: "n8n-nodes-base.createRecord",
        parameters: {
          resource: "Task",
          data: {
            title: "Upsell Opportunity — {{ $json.business_name }}",
            description: "Post-assessment (RED posture) upsell: propose monitoring retainer",
            status: "open",
            priority: "high",
          },
        },
      },
    ],
  },
};
