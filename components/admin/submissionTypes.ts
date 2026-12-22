// Labels for each kind of form submission and its extra fields.
export const submissionTypes = {
  mentor: {
    label: "Mentor applications",
    fields: {
      location: "City / town",
      current_role: "Currently",
      links: "Links",
      areas: "Areas",
      experience: "Experience",
      availability: "Time available",
      format: "Format",
      motivation: "Why they want to mentor",
      heard_from: "Heard about us from",
    },
  },
  contact: {
    label: "Messages",
    fields: { message: "Message" },
  },
  newsletter: {
    label: "Newsletter",
    fields: {},
  },
  registration: {
    label: "Old registrations",
    fields: {
      age_group: "Age group",
      location: "Town / community",
      program: "Program",
      format: "Preferred format",
      notes: "Notes",
    },
  },
} as const;

export type SubmissionType = keyof typeof submissionTypes;
