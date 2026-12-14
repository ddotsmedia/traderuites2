// Sections that can be removed from a page in the admin panel. A page's JSON lists removed keys in hiddenSections.
export const SECTIONS: Record<string, [string, string][]> = {
  home: [['hero', 'Top banner (heading, buttons, learning route)'], ['about', 'About the Academy'], ['why', 'Principle cards'], ['glance', 'Academy at a glance (stats)'], ['course', 'Four levels, seventeen courses'], ['offer', 'What we offer'], ['mentorship', 'Free Mentorship and session times'], ['championship', 'Championship banner'], ['faq', 'FAQ preview']],
  about: [['cards', 'Mission cards'], ['mentor', 'Mentor'], ['history', 'Our history']],
  championship: [['tiers', 'Prize table'], ['rules', 'Rules']],
  community: [['channels', 'Channel cards'], ['rules', 'Community rules'], ['stories', 'Member stories']],
  live: [['schedule', 'Weekly schedule'], ['videos', 'Recent videos']],
};
export const shows = (P: any, key: string) => !(P?.hiddenSections ?? []).includes(key);
