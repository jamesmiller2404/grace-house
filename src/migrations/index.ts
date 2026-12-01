import * as migration_20261009_022806 from './20261009_022806';
import * as migration_20261010_060830_initial from './20261010_060830_initial';
import * as migration_20261010_172832_add_media_objectkey from './20261010_172832_add_media_objectkey';
import * as migration_20261011_022929_add_event_image_position from './20261011_022929_add_event_image_position';
import * as migration_20261011_034500_make_event_image_optional from './20261011_034500_make_event_image_optional';
import * as migration_20261012_051759_make_event_description_and_start_time_optional from './20261012_051759_make_event_description_and_start_time_optional';
import * as migration_20261012_084452_hero from './20261012_084452_hero';
import * as migration_20261012_172205_intro from './20261012_172205_intro';
import * as migration_20261012_215035_home_layout from './20261012_215035_home_layout';
import * as migration_20261013_061623_stories from './20261013_061623_stories';
import * as migration_20261014_055905_donate_page from './20261014_055905_donate_page';
import * as migration_20261014_061904_donate_generic_sections from './20261014_061904_donate_generic_sections';
import * as migration_20261014_065411_donate_text_blocks from './20261014_065411_donate_text_blocks';
import * as migration_20261014_074937_custom_pages from './20261014_074937_custom_pages';
import * as migration_20261015_001720_get_help_now from './20261015_001720_get_help_now';
import * as migration_20261015_025500_contact_info from './20261015_025500_contact_info';
import * as migration_20261015_043922_add_footer_and_phone_picker_columns from './20261015_043922_add_footer_and_phone_picker_columns';
import * as migration_20261015_044030_carry_phone_into_picker_drop_old_fields from './20261015_044030_carry_phone_into_picker_drop_old_fields';
import * as migration_20261015_064117_contact_info_addresses from './20261015_064117_contact_info_addresses';
import * as migration_20261015_065658_footer_address_picker from './20261015_065658_footer_address_picker';
import * as migration_20261015_065846_require_footer_address_choice from './20261015_065846_require_footer_address_choice';
import * as migration_20261015_071434_events_contact_pickers from './20261015_071434_events_contact_pickers';
import * as migration_20261015_071529_carry_event_contact_into_pickers from './20261015_071529_carry_event_contact_into_pickers';
import * as migration_20261015_075010_home_layout_custom_page from './20261015_075010_home_layout_custom_page';
import * as migration_20261102_063140_sync_schema from './20261102_063140_sync_schema';
import * as migration_20261102_065655_add_faq from './20261102_065655_add_faq';
import * as migration_20261103_073348 from './20261103_073348';
import * as migration_20261105_065109 from './20261105_065109';
import * as migration_20261106_063133 from './20261106_063133';
import * as migration_20261106_084416 from './20261106_084416';
import * as migration_20261106_091846 from './20261106_091846';
import * as migration_20261107_030000_add_inline_photos_to_story_event_donate from './20261107_030000_add_inline_photos_to_story_event_donate';
import * as migration_20261107_193200_lives_changed_optional_pillar_remove_card_quote from './20261107_193200_lives_changed_optional_pillar_remove_card_quote';
import * as migration_20261108_035152 from './20261108_035152';
import * as migration_20261108_075619 from './20261108_075619';
import * as migration_20261109_012056 from './20261109_012056';
import * as migration_20261110_074900_story_date_to_date_field from './20261110_074900_story_date_to_date_field';
import * as migration_20261114_031204 from './20261114_031204';
import * as migration_20261114_110127_IntroBlocks from './20261114_110127_IntroBlocks';
import * as migration_20261114_120000_add_intro_content from './20261114_120000_add_intro_content';
import * as migration_20261115_021337 from './20261115_021337';
import * as migration_20261115_162300_board_of_directors from './20261115_162300_board_of_directors';
import * as migration_20261116_020000_add_board_image_position from './20261116_020000_add_board_image_position';
import * as migration_20261116_180000_media_lists from './20261116_180000_media_lists';
import * as migration_20261118_000000_media_tags from './20261118_000000_media_tags';
import * as migration_20261118_190000_remove_media_lists from './20261118_190000_remove_media_lists';
import * as migration_20261119_010000_make_media_alt_nullable from './20261119_010000_make_media_alt_nullable';
import * as migration_20261123_005702 from './20261123_005702';
import * as migration_20261123_093836 from './20261123_093836';
import * as migration_20261124_031423 from './20261124_031423';
import * as migration_20261125_194810 from './20261125_194810';
import * as migration_20261125_202328_hero_font_sizes from './20261125_202328_hero_font_sizes';
import * as migration_20261125_204702_hero_subtext_and_shadow from './20261125_204702_hero_subtext_and_shadow';
import * as migration_20261125_213000_restore_media_objectkey from './20261125_213000_restore_media_objectkey';
import * as migration_20261125_220036_stories_drafts from './20261125_220036_stories_drafts';
import * as migration_20261125_221500_backfill_stories_versions from './20261125_221500_backfill_stories_versions';
import * as migration_20261125_234142_stories_image_zoom from './20261125_234142_stories_image_zoom';
import * as migration_20261126_001228_custom_pages_columns from './20261126_001228_custom_pages_columns';
import * as migration_20261126_014930_custom_pages_title_alignment from './20261126_014930_custom_pages_title_alignment';
import * as migration_20261126_025634_divider_images_and_mission_blocks from './20261126_025634_divider_images_and_mission_blocks';
import * as migration_20261126_032800_divider_image_static_paths from './20261126_032800_divider_image_static_paths';
import * as migration_20261126_081000_news_and_support from './20261126_081000_news_and_support';
import * as migration_20261127_095500_get_help_now_editable_copy from './20261127_095500_get_help_now_editable_copy';
import * as migration_20261127_105000_header_global from './20261127_105000_header_global';
import * as migration_20261127_234500_header_top_bar_phone from './20261127_234500_header_top_bar_phone';
import * as migration_20261128_004500_custom_pages_menu_location from './20261128_004500_custom_pages_menu_location';
import * as migration_20261128_131000_news_and_support_settings from './20261128_131000_news_and_support_settings';
import * as migration_20261129_161500_news_and_support_author_title from './20261129_161500_news_and_support_author_title';
import * as migration_20261129_163500_news_and_support_image_framing from './20261129_163500_news_and_support_image_framing';
import * as migration_20261129_164800_events_image_zoom from './20261129_164800_events_image_zoom';
import * as migration_20261129_170500_block_photo_framing from './20261129_170500_block_photo_framing';
import * as migration_20261130_155600_mission_page_alignment_and_dropcap from './20261130_155600_mission_page_alignment_and_dropcap';
import * as migration_20261130_161200_mission_paragraph_alignment from './20261130_161200_mission_paragraph_alignment';
import * as migration_20261130_180000_standardized_content_blocks from './20261130_180000_standardized_content_blocks';
import * as migration_20261130_182500_tier2_content_blocks from './20261130_182500_tier2_content_blocks';
import * as migration_20261130_190800_content_surface from './20261130_190800_content_surface';
import * as migration_20261130_192500_content_surface_custom_shadow from './20261130_192500_content_surface_custom_shadow';
import * as migration_20261130_232000_content_surface_margins from './20261130_232000_content_surface_margins';

export const migrations = [
  {
    up: migration_20261009_022806.up,
    down: migration_20261009_022806.down,
    name: '20261009_022806',
  },
  {
    up: migration_20261010_060830_initial.up,
    down: migration_20261010_060830_initial.down,
    name: '20261010_060830_initial',
  },
  {
    up: migration_20261010_172832_add_media_objectkey.up,
    down: migration_20261010_172832_add_media_objectkey.down,
    name: '20261010_172832_add_media_objectkey',
  },
  {
    up: migration_20261011_022929_add_event_image_position.up,
    down: migration_20261011_022929_add_event_image_position.down,
    name: '20261011_022929_add_event_image_position',
  },
  {
    up: migration_20261011_034500_make_event_image_optional.up,
    down: migration_20261011_034500_make_event_image_optional.down,
    name: '20261011_034500_make_event_image_optional',
  },
  {
    up: migration_20261012_051759_make_event_description_and_start_time_optional.up,
    down: migration_20261012_051759_make_event_description_and_start_time_optional.down,
    name: '20261012_051759_make_event_description_and_start_time_optional',
  },
  {
    up: migration_20261012_084452_hero.up,
    down: migration_20261012_084452_hero.down,
    name: '20261012_084452_hero',
  },
  {
    up: migration_20261012_172205_intro.up,
    down: migration_20261012_172205_intro.down,
    name: '20261012_172205_intro',
  },
  {
    up: migration_20261012_215035_home_layout.up,
    down: migration_20261012_215035_home_layout.down,
    name: '20261012_215035_home_layout',
  },
  {
    up: migration_20261013_061623_stories.up,
    down: migration_20261013_061623_stories.down,
    name: '20261013_061623_stories',
  },
  {
    up: migration_20261014_055905_donate_page.up,
    down: migration_20261014_055905_donate_page.down,
    name: '20261014_055905_donate_page',
  },
  {
    up: migration_20261014_061904_donate_generic_sections.up,
    down: migration_20261014_061904_donate_generic_sections.down,
    name: '20261014_061904_donate_generic_sections',
  },
  {
    up: migration_20261014_065411_donate_text_blocks.up,
    down: migration_20261014_065411_donate_text_blocks.down,
    name: '20261014_065411_donate_text_blocks',
  },
  {
    up: migration_20261014_074937_custom_pages.up,
    down: migration_20261014_074937_custom_pages.down,
    name: '20261014_074937_custom_pages',
  },
  {
    up: migration_20261015_001720_get_help_now.up,
    down: migration_20261015_001720_get_help_now.down,
    name: '20261015_001720_get_help_now',
  },
  {
    up: migration_20261015_025500_contact_info.up,
    down: migration_20261015_025500_contact_info.down,
    name: '20261015_025500_contact_info',
  },
  {
    up: migration_20261015_043922_add_footer_and_phone_picker_columns.up,
    down: migration_20261015_043922_add_footer_and_phone_picker_columns.down,
    name: '20261015_043922_add_footer_and_phone_picker_columns',
  },
  {
    up: migration_20261015_044030_carry_phone_into_picker_drop_old_fields.up,
    down: migration_20261015_044030_carry_phone_into_picker_drop_old_fields.down,
    name: '20261015_044030_carry_phone_into_picker_drop_old_fields',
  },
  {
    up: migration_20261015_064117_contact_info_addresses.up,
    down: migration_20261015_064117_contact_info_addresses.down,
    name: '20261015_064117_contact_info_addresses',
  },
  {
    up: migration_20261015_065658_footer_address_picker.up,
    down: migration_20261015_065658_footer_address_picker.down,
    name: '20261015_065658_footer_address_picker',
  },
  {
    up: migration_20261015_065846_require_footer_address_choice.up,
    down: migration_20261015_065846_require_footer_address_choice.down,
    name: '20261015_065846_require_footer_address_choice',
  },
  {
    up: migration_20261015_071434_events_contact_pickers.up,
    down: migration_20261015_071434_events_contact_pickers.down,
    name: '20261015_071434_events_contact_pickers',
  },
  {
    up: migration_20261015_071529_carry_event_contact_into_pickers.up,
    down: migration_20261015_071529_carry_event_contact_into_pickers.down,
    name: '20261015_071529_carry_event_contact_into_pickers',
  },
  {
    up: migration_20261015_075010_home_layout_custom_page.up,
    down: migration_20261015_075010_home_layout_custom_page.down,
    name: '20261015_075010_home_layout_custom_page',
  },
  {
    up: migration_20261102_063140_sync_schema.up,
    down: migration_20261102_063140_sync_schema.down,
    name: '20261102_063140_sync_schema',
  },
  {
    up: migration_20261102_065655_add_faq.up,
    down: migration_20261102_065655_add_faq.down,
    name: '20261102_065655_add_faq',
  },
  {
    up: migration_20261103_073348.up,
    down: migration_20261103_073348.down,
    name: '20261103_073348',
  },
  {
    up: migration_20261105_065109.up,
    down: migration_20261105_065109.down,
    name: '20261105_065109',
  },
  {
    up: migration_20261106_063133.up,
    down: migration_20261106_063133.down,
    name: '20261106_063133',
  },
  {
    up: migration_20261106_084416.up,
    down: migration_20261106_084416.down,
    name: '20261106_084416',
  },
  {
    up: migration_20261106_091846.up,
    down: migration_20261106_091846.down,
    name: '20261106_091846',
  },
  {
    up: migration_20261107_030000_add_inline_photos_to_story_event_donate.up,
    down: migration_20261107_030000_add_inline_photos_to_story_event_donate.down,
    name: '20261107_030000_add_inline_photos_to_story_event_donate',
  },
  {
    up: migration_20261107_193200_lives_changed_optional_pillar_remove_card_quote.up,
    down: migration_20261107_193200_lives_changed_optional_pillar_remove_card_quote.down,
    name: '20261107_193200_lives_changed_optional_pillar_remove_card_quote',
  },
  {
    up: migration_20261108_035152.up,
    down: migration_20261108_035152.down,
    name: '20261108_035152',
  },
  {
    up: migration_20261108_075619.up,
    down: migration_20261108_075619.down,
    name: '20261108_075619',
  },
  {
    up: migration_20261109_012056.up,
    down: migration_20261109_012056.down,
    name: '20261109_012056',
  },
  {
    up: migration_20261110_074900_story_date_to_date_field.up,
    down: migration_20261110_074900_story_date_to_date_field.down,
    name: '20261110_074900_story_date_to_date_field',
  },
  {
    up: migration_20261114_031204.up,
    down: migration_20261114_031204.down,
    name: '20261114_031204',
  },
  {
    up: migration_20261114_110127_IntroBlocks.up,
    down: migration_20261114_110127_IntroBlocks.down,
    name: '20261114_110127_IntroBlocks',
  },
  {
    up: migration_20261114_120000_add_intro_content.up,
    down: migration_20261114_120000_add_intro_content.down,
    name: '20261114_120000_add_intro_content',
  },
  {
    up: migration_20261115_021337.up,
    down: migration_20261115_021337.down,
    name: '20261115_021337',
  },
  {
    up: migration_20261115_162300_board_of_directors.up,
    down: migration_20261115_162300_board_of_directors.down,
    name: '20261115_162300_board_of_directors',
  },
  {
    up: migration_20261116_020000_add_board_image_position.up,
    down: migration_20261116_020000_add_board_image_position.down,
    name: '20261116_020000_add_board_image_position',
  },
  {
    up: migration_20261116_180000_media_lists.up,
    down: migration_20261116_180000_media_lists.down,
    name: '20261116_180000_media_lists',
  },
  {
    up: migration_20261118_000000_media_tags.up,
    down: migration_20261118_000000_media_tags.down,
    name: '20261118_000000_media_tags',
  },
  {
    up: migration_20261118_190000_remove_media_lists.up,
    down: migration_20261118_190000_remove_media_lists.down,
    name: '20261118_190000_remove_media_lists',
  },
  {
    up: migration_20261119_010000_make_media_alt_nullable.up,
    down: migration_20261119_010000_make_media_alt_nullable.down,
    name: '20261119_010000_make_media_alt_nullable',
  },
  {
    up: migration_20261123_005702.up,
    down: migration_20261123_005702.down,
    name: '20261123_005702',
  },
  {
    up: migration_20261123_093836.up,
    down: migration_20261123_093836.down,
    name: '20261123_093836',
  },
  {
    up: migration_20261124_031423.up,
    down: migration_20261124_031423.down,
    name: '20261124_031423',
  },
  {
    up: migration_20261125_194810.up,
    down: migration_20261125_194810.down,
    name: '20261125_194810',
  },
  {
    up: migration_20261125_202328_hero_font_sizes.up,
    down: migration_20261125_202328_hero_font_sizes.down,
    name: '20261125_202328_hero_font_sizes',
  },
  {
    up: migration_20261125_204702_hero_subtext_and_shadow.up,
    down: migration_20261125_204702_hero_subtext_and_shadow.down,
    name: '20261125_204702_hero_subtext_and_shadow',
  },
  {
    up: migration_20261125_213000_restore_media_objectkey.up,
    down: migration_20261125_213000_restore_media_objectkey.down,
    name: '20261125_213000_restore_media_objectkey',
  },
  {
    up: migration_20261125_220036_stories_drafts.up,
    down: migration_20261125_220036_stories_drafts.down,
    name: '20261125_220036_stories_drafts',
  },
  {
    up: migration_20261125_221500_backfill_stories_versions.up,
    down: migration_20261125_221500_backfill_stories_versions.down,
    name: '20261125_221500_backfill_stories_versions',
  },
  {
    up: migration_20261125_234142_stories_image_zoom.up,
    down: migration_20261125_234142_stories_image_zoom.down,
    name: '20261125_234142_stories_image_zoom',
  },
  {
    up: migration_20261126_001228_custom_pages_columns.up,
    down: migration_20261126_001228_custom_pages_columns.down,
    name: '20261126_001228_custom_pages_columns',
  },
  {
    up: migration_20261126_014930_custom_pages_title_alignment.up,
    down: migration_20261126_014930_custom_pages_title_alignment.down,
    name: '20261126_014930_custom_pages_title_alignment',
  },
  {
    up: migration_20261126_025634_divider_images_and_mission_blocks.up,
    down: migration_20261126_025634_divider_images_and_mission_blocks.down,
    name: '20261126_025634_divider_images_and_mission_blocks',
  },
  {
    up: migration_20261126_032800_divider_image_static_paths.up,
    down: migration_20261126_032800_divider_image_static_paths.down,
    name: '20261126_032800_divider_image_static_paths',
  },
  {
    up: migration_20261126_081000_news_and_support.up,
    down: migration_20261126_081000_news_and_support.down,
    name: '20261126_081000_news_and_support',
  },
  {
    up: migration_20261127_095500_get_help_now_editable_copy.up,
    down: migration_20261127_095500_get_help_now_editable_copy.down,
    name: '20261127_095500_get_help_now_editable_copy',
  },
  {
    up: migration_20261127_105000_header_global.up,
    down: migration_20261127_105000_header_global.down,
    name: '20261127_105000_header_global',
  },
  {
    up: migration_20261127_234500_header_top_bar_phone.up,
    down: migration_20261127_234500_header_top_bar_phone.down,
    name: '20261127_234500_header_top_bar_phone',
  },
  {
    up: migration_20261128_004500_custom_pages_menu_location.up,
    down: migration_20261128_004500_custom_pages_menu_location.down,
    name: '20261128_004500_custom_pages_menu_location',
  },
  {
    up: migration_20261128_131000_news_and_support_settings.up,
    down: migration_20261128_131000_news_and_support_settings.down,
    name: '20261128_131000_news_and_support_settings',
  },
  {
    up: migration_20261129_161500_news_and_support_author_title.up,
    down: migration_20261129_161500_news_and_support_author_title.down,
    name: '20261129_161500_news_and_support_author_title',
  },
  {
    up: migration_20261129_163500_news_and_support_image_framing.up,
    down: migration_20261129_163500_news_and_support_image_framing.down,
    name: '20261129_163500_news_and_support_image_framing',
  },
  {
    up: migration_20261129_164800_events_image_zoom.up,
    down: migration_20261129_164800_events_image_zoom.down,
    name: '20261129_164800_events_image_zoom',
  },
  {
    up: migration_20261129_170500_block_photo_framing.up,
    down: migration_20261129_170500_block_photo_framing.down,
    name: '20261129_170500_block_photo_framing',
  },
  {
    up: migration_20261130_155600_mission_page_alignment_and_dropcap.up,
    down: migration_20261130_155600_mission_page_alignment_and_dropcap.down,
    name: '20261130_155600_mission_page_alignment_and_dropcap',
  },
  {
    up: migration_20261130_161200_mission_paragraph_alignment.up,
    down: migration_20261130_161200_mission_paragraph_alignment.down,
    name: '20261130_161200_mission_paragraph_alignment',
  },
  {
    up: migration_20261130_180000_standardized_content_blocks.up,
    down: migration_20261130_180000_standardized_content_blocks.down,
    name: '20261130_180000_standardized_content_blocks',
  },
  {
    up: migration_20261130_182500_tier2_content_blocks.up,
    down: migration_20261130_182500_tier2_content_blocks.down,
    name: '20261130_182500_tier2_content_blocks',
  },
  {
    up: migration_20261130_190800_content_surface.up,
    down: migration_20261130_190800_content_surface.down,
    name: '20261130_190800_content_surface',
  },
  {
    up: migration_20261130_192500_content_surface_custom_shadow.up,
    down: migration_20261130_192500_content_surface_custom_shadow.down,
    name: '20261130_192500_content_surface_custom_shadow',
  },
  {
    up: migration_20261130_232000_content_surface_margins.up,
    down: migration_20261130_232000_content_surface_margins.down,
    name: '20261130_232000_content_surface_margins',
  },
];
