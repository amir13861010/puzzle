import * as migration_20261029_071914_add_seo_settings from './20261029_071914_add_seo_settings';
import * as migration_20261106_193706_add_course_curriculum_and_instructors from './20261106_193706_add_course_curriculum_and_instructors';
import * as migration_20261106_205207_add_dynamic_course_sections from './20261106_205207_add_dynamic_course_sections';
import * as migration_20261209_142200_add_post_gallery from './20261209_142200_add_post_gallery';
import * as migration_20261216_120000_add_post_audio from './20261216_120000_add_post_audio';
import * as migration_20261228_154000_add_course_section_banner_layout from './20261228_154000_add_course_section_banner_layout';

export const migrations = [
  {
    up: migration_20261029_071914_add_seo_settings.up,
    down: migration_20261029_071914_add_seo_settings.down,
    name: '20261029_071914_add_seo_settings',
  },
  {
    up: migration_20261106_193706_add_course_curriculum_and_instructors.up,
    down: migration_20261106_193706_add_course_curriculum_and_instructors.down,
    name: '20261106_193706_add_course_curriculum_and_instructors',
  },
  {
    up: migration_20261106_205207_add_dynamic_course_sections.up,
    down: migration_20261106_205207_add_dynamic_course_sections.down,
    name: '20261106_205207_add_dynamic_course_sections'
  },
  {
    up: migration_20261209_142200_add_post_gallery.up,
    down: migration_20261209_142200_add_post_gallery.down,
    name: '20261209_142200_add_post_gallery',
  },
  {
    up: migration_20261216_120000_add_post_audio.up,
    down: migration_20261216_120000_add_post_audio.down,
    name: '20261216_120000_add_post_audio',
  },
  {
    up: migration_20261228_154000_add_course_section_banner_layout.up,
    down: migration_20261228_154000_add_course_section_banner_layout.down,
    name: '20261228_154000_add_course_section_banner_layout',
  },
];
