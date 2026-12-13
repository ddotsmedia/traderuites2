// Sections that can be removed from a page in the admin panel. A page's JSON lists removed keys in hiddenSections.
export const SECTIONS: Record<string, [string, string][]> = {
  home: [['hero', 'Top banner (heading, buttons, stats)'], ['why', 'Why learn with us cards'], ['course', 'Course levels'], ['championship', 'Championship banner'], ['community', 'Community links'], ['faq', 'FAQ preview']],
  about: [['cards', 'Mission cards'], ['mentor', 'Mentor'], ['history', 'Our history']],
  championship: [['tiers', 'Prize table'], ['rules', 'Rules']],
  community: [['channels', 'Channel cards'], ['rules', 'Community rules'], ['stories', 'Member stories']],
  live: [['schedule', 'Weekly schedule'], ['videos', 'Recent videos']],
};
export const shows = (P: any, key: string) => !(P?.hiddenSections ?? []).includes(key);
