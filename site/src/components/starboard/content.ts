export type DocTopic = "start" | "settings" | "commands" | "troubleshooting";

export const DOC_TOPICS: Record<DocTopic, { path: string; icon: string }> = {
  start: {
    path: "",
    icon: '<path d="M12 9.5v13l11-6.5z" fill="#ef9f27" stroke="#ef9f27" stroke-width="2" stroke-linejoin="round" />',
  },
  settings: {
    path: "settings/",
    icon: '<path d="M13 8.5L10.5 24.5M20.5 8.5L18 24.5M8 13.5H24M7 19.5H23" stroke="#ef9f27" stroke-width="3.2" stroke-linecap="round" fill="none" />',
  },
  commands: {
    path: "commands/",
    icon: '<path d="M19.5 8L12.5 24" stroke="#ef9f27" stroke-width="3.4" stroke-linecap="round" />',
  },
  troubleshooting: {
    path: "troubleshooting/",
    icon: '<circle cx="16" cy="16" r="9" fill="none" stroke="#ef9f27" stroke-width="3" /><path d="M13.4 13.6a2.7 2.7 0 1 1 3.6 2.5c-.7.3-1 .8-1 1.5" fill="none" stroke="#f1efe8" stroke-width="2.4" stroke-linecap="round" /><circle cx="16" cy="21" r="1.4" fill="#f1efe8" />',
  },
};
