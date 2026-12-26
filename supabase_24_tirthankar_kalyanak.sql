-- ============================================================================
-- 24 TIRTHANKAR PANCH KALYANAK (120 ENTRIES) FOR SUPABASE
-- Linked to public.jain_tithis(tithi_key) via FOREIGN KEY
-- Run this in Supabase Dashboard -> SQL Editor
-- ============================================================================

WITH raw_kalyanak(month, paksha, tithi, tirthankar, kalyanak_type) AS (
  VALUES
    -- 1. Bhagwan Rishabhdev (Vrishabhnath)
    ('Ashadh', 'Krishna', 'Dwitiya', '1. Bhagwan Rishabhdev (वृषभनाथ)', 'Garbh Kalyanak'),
    ('Chaitra', 'Krishna', 'Navami', '1. Bhagwan Rishabhdev (वृषभनाथ)', 'Janma Kalyanak'),
    ('Chaitra', 'Krishna', 'Navami', '1. Bhagwan Rishabhdev (वृषभनाथ)', 'Tap Kalyanak'),
    ('Phalgun', 'Krishna', 'Ekadashi', '1. Bhagwan Rishabhdev (वृषभनाथ)', 'Kevalgyan Kalyanak'),
    ('Magh', 'Krishna', 'Chaturdashi', '1. Bhagwan Rishabhdev (वृषभनाथ)', 'Moksha Kalyanak'),

    -- 2. Bhagwan Ajitnath
    ('Jyeshtha', 'Krishna', 'Amavasya', '2. Bhagwan Ajitnath (अजितनाथ)', 'Garbh Kalyanak'),
    ('Magh', 'Shukla', 'Dashami', '2. Bhagwan Ajitnath (अजितनाथ)', 'Janma Kalyanak'),
    ('Magh', 'Shukla', 'Dashami', '2. Bhagwan Ajitnath (अजितनाथ)', 'Tap Kalyanak'),
    ('Paush', 'Shukla', 'Ekadashi', '2. Bhagwan Ajitnath (अजितनाथ)', 'Kevalgyan Kalyanak'),
    ('Chaitra', 'Shukla', 'Panchami', '2. Bhagwan Ajitnath (अजितनाथ)', 'Moksha Kalyanak'),

    -- 3. Bhagwan Sambhavnath
    ('Phalgun', 'Shukla', 'Ashtami', '3. Bhagwan Sambhavnath (सम्भवनाथ)', 'Garbh Kalyanak'),
    ('Kartik', 'Shukla', 'Purnima', '3. Bhagwan Sambhavnath (सम्भवनाथ)', 'Janma Kalyanak'),
    ('Ashwin', 'Shukla', 'Purnima', '3. Bhagwan Sambhavnath (सम्भवनाथ)', 'Tap Kalyanak'),
    ('Kartik', 'Krishna', 'Chaturthi', '3. Bhagwan Sambhavnath (सम्भवनाथ)', 'Kevalgyan Kalyanak'),
    ('Chaitra', 'Shukla', 'Shashthi', '3. Bhagwan Sambhavnath (सम्भवनाथ)', 'Moksha Kalyanak'),

    -- 4. Bhagwan Abhinandannath
    ('Vaishakh', 'Shukla', 'Shashthi', '4. Bhagwan Abhinandannath (अभिनन्दननाथ)', 'Garbh Kalyanak'),
    ('Magh', 'Shukla', 'Dwadashi', '4. Bhagwan Abhinandannath (अभिनन्दननाथ)', 'Janma Kalyanak'),
    ('Magh', 'Shukla', 'Dwadashi', '4. Bhagwan Abhinandannath (अभिनन्दननाथ)', 'Tap Kalyanak'),
    ('Paush', 'Shukla', 'Chaturdashi', '4. Bhagwan Abhinandannath (अभिनन्दननाथ)', 'Kevalgyan Kalyanak'),
    ('Vaishakh', 'Shukla', 'Shashthi', '4. Bhagwan Abhinandannath (अभिनन्दननाथ)', 'Moksha Kalyanak'),

    -- 5. Bhagwan Sumatinath
    ('Shravan', 'Shukla', 'Dwitiya', '5. Bhagwan Sumatinath (सुमतिनाथ)', 'Garbh Kalyanak'),
    ('Chaitra', 'Shukla', 'Ekadashi', '5. Bhagwan Sumatinath (सुमतिनाथ)', 'Janma Kalyanak'),
    ('Chaitra', 'Shukla', 'Ekadashi', '5. Bhagwan Sumatinath (सुमतिनाथ)', 'Tap Kalyanak'),
    ('Chaitra', 'Shukla', 'Ekadashi', '5. Bhagwan Sumatinath (सुमतिनाथ)', 'Kevalgyan Kalyanak'),
    ('Chaitra', 'Shukla', 'Ekadashi', '5. Bhagwan Sumatinath (सुमतिनाथ)', 'Moksha Kalyanak'),

    -- 6. Bhagwan Padmaprabhu
    ('Magh', 'Krishna', 'Shashthi', '6. Bhagwan Padmaprabhu (पद्मप्रभनाथ)', 'Garbh Kalyanak'),
    ('Kartik', 'Shukla', 'Trayodashi', '6. Bhagwan Padmaprabhu (पद्मप्रभनाथ)', 'Janma Kalyanak'),
    ('Kartik', 'Shukla', 'Trayodashi', '6. Bhagwan Padmaprabhu (पद्मप्रभनाथ)', 'Tap Kalyanak'),
    ('Chaitra', 'Shukla', 'Purnima', '6. Bhagwan Padmaprabhu (पद्मप्रभनाथ)', 'Kevalgyan Kalyanak'),
    ('Phalgun', 'Krishna', 'Chaturthi', '6. Bhagwan Padmaprabhu (पद्मप्रभनाथ)', 'Moksha Kalyanak'),

    -- 7. Bhagwan Suparshvanath
    ('Bhadrapada', 'Shukla', 'Shashthi', '7. Bhagwan Suparshvanath (सुपार्श्वनाथ)', 'Garbh Kalyanak'),
    ('Jyeshtha', 'Shukla', 'Dwadashi', '7. Bhagwan Suparshvanath (सुपार्श्वनाथ)', 'Janma Kalyanak'),
    ('Jyeshtha', 'Shukla', 'Dwadashi', '7. Bhagwan Suparshvanath (सुपार्श्वनाथ)', 'Tap Kalyanak'),
    ('Phalgun', 'Krishna', 'Shashthi', '7. Bhagwan Suparshvanath (सुपार्श्वनाथ)', 'Kevalgyan Kalyanak'),
    ('Phalgun', 'Krishna', 'Saptami', '7. Bhagwan Suparshvanath (सुपार्श्वनाथ)', 'Moksha Kalyanak'),

    -- 8. Bhagwan Chandraprabhu
    ('Chaitra', 'Krishna', 'Panchami', '8. Bhagwan Chandraprabhu (चन्द्रप्रभनाथ)', 'Garbh Kalyanak'),
    ('Paush', 'Krishna', 'Ekadashi', '8. Bhagwan Chandraprabhu (चन्द्रप्रभनाथ)', 'Janma Kalyanak'),
    ('Paush', 'Krishna', 'Ekadashi', '8. Bhagwan Chandraprabhu (चन्द्रप्रभनाथ)', 'Tap Kalyanak'),
    ('Phalgun', 'Krishna', 'Saptami', '8. Bhagwan Chandraprabhu (चन्द्रप्रभनाथ)', 'Kevalgyan Kalyanak'),
    ('Phalgun', 'Shukla', 'Saptami', '8. Bhagwan Chandraprabhu (चन्द्रप्रभनाथ)', 'Moksha Kalyanak'),

    -- 9. Bhagwan Pushpadanta
    ('Phalgun', 'Krishna', 'Navami', '9. Bhagwan Pushpadanta (पुष्पदन्त)', 'Garbh Kalyanak'),
    ('Margashirsha', 'Shukla', 'Pratipada', '9. Bhagwan Pushpadanta (पुष्पदन्त)', 'Janma Kalyanak'),
    ('Margashirsha', 'Shukla', 'Pratipada', '9. Bhagwan Pushpadanta (पुष्पदन्त)', 'Tap Kalyanak'),
    ('Kartik', 'Shukla', 'Dwitiya', '9. Bhagwan Pushpadanta (पुष्पदन्त)', 'Kevalgyan Kalyanak'),
    ('Ashwin', 'Shukla', 'Ashtami', '9. Bhagwan Pushpadanta (पुष्पदन्त)', 'Moksha Kalyanak'),

    -- 10. Bhagwan Sheetalnath
    ('Chaitra', 'Krishna', 'Ashtami', '10. Bhagwan Sheetalnath (शीतलनाथ)', 'Garbh Kalyanak'),
    ('Magh', 'Krishna', 'Dwadashi', '10. Bhagwan Sheetalnath (शीतलनाथ)', 'Janma Kalyanak'),
    ('Magh', 'Krishna', 'Dwadashi', '10. Bhagwan Sheetalnath (शीतलनाथ)', 'Tap Kalyanak'),
    ('Paush', 'Krishna', 'Chaturdashi', '10. Bhagwan Sheetalnath (शीतलनाथ)', 'Kevalgyan Kalyanak'),
    ('Ashwin', 'Shukla', 'Ashtami', '10. Bhagwan Sheetalnath (शीतलनाथ)', 'Moksha Kalyanak'),

    -- 11. Bhagwan Shreyansanath
    ('Jyeshtha', 'Krishna', 'Ashtami', '11. Bhagwan Shreyansanath (श्रेयांसनाथ)', 'Garbh Kalyanak'),
    ('Phalgun', 'Krishna', 'Ekadashi', '11. Bhagwan Shreyansanath (श्रेयांसनाथ)', 'Janma Kalyanak'),
    ('Phalgun', 'Krishna', 'Ekadashi', '11. Bhagwan Shreyansanath (श्रेयांसनाथ)', 'Tap Kalyanak'),
    ('Magh', 'Krishna', 'Amavasya', '11. Bhagwan Shreyansanath (श्रेयांसनाथ)', 'Kevalgyan Kalyanak'),
    ('Shravan', 'Shukla', 'Purnima', '11. Bhagwan Shreyansanath (श्रेयांसनाथ)', 'Moksha Kalyanak'),

    -- 12. Bhagwan Vasupujya
    ('Ashadh', 'Krishna', 'Shashthi', '12. Bhagwan Vasupujya (वासुपूज्यनाथ)', 'Garbh Kalyanak'),
    ('Phalgun', 'Krishna', 'Chaturdashi', '12. Bhagwan Vasupujya (वासुपूज्यनाथ)', 'Janma Kalyanak'),
    ('Phalgun', 'Krishna', 'Chaturdashi', '12. Bhagwan Vasupujya (वासुपूज्यनाथ)', 'Tap Kalyanak'),
    ('Bhadrapada', 'Shukla', 'Dwitiya', '12. Bhagwan Vasupujya (वासुपूज्यनाथ)', 'Kevalgyan Kalyanak'),
    ('Bhadrapada', 'Shukla', 'Chaturdashi', '12. Bhagwan Vasupujya (वासुपूज्यनाथ)', 'Moksha Kalyanak'),

    -- 13. Bhagwan Vimalnath
    ('Jyeshtha', 'Krishna', 'Dashami', '13. Bhagwan Vimalnath (विमलनाथ)', 'Garbh Kalyanak'),
    ('Magh', 'Shukla', 'Chaturthi', '13. Bhagwan Vimalnath (विमलनाथ)', 'Janma Kalyanak'),
    ('Magh', 'Shukla', 'Chaturthi', '13. Bhagwan Vimalnath (विमलनाथ)', 'Tap Kalyanak'),
    ('Magh', 'Shukla', 'Shashthi', '13. Bhagwan Vimalnath (विमलनाथ)', 'Kevalgyan Kalyanak'),
    ('Ashadh', 'Krishna', 'Shashthi', '13. Bhagwan Vimalnath (विमलनाथ)', 'Moksha Kalyanak'),

    -- 14. Bhagwan Anantnath
    ('Kartik', 'Krishna', 'Pratipada', '14. Bhagwan Anantnath (अनन्तनाथ)', 'Garbh Kalyanak'),
    ('Jyeshtha', 'Krishna', 'Dwadashi', '14. Bhagwan Anantnath (अनन्तनाथ)', 'Janma Kalyanak'),
    ('Jyeshtha', 'Krishna', 'Dwadashi', '14. Bhagwan Anantnath (अनन्तनाथ)', 'Tap Kalyanak'),
    ('Chaitra', 'Krishna', 'Amavasya', '14. Bhagwan Anantnath (अनन्तनाथ)', 'Kevalgyan Kalyanak'),
    ('Chaitra', 'Krishna', 'Amavasya', '14. Bhagwan Anantnath (अनन्तनाथ)', 'Moksha Kalyanak'),

    -- 15. Bhagwan Dharmanath
    ('Vaishakh', 'Shukla', 'Ashtami', '15. Bhagwan Dharmanath (धर्मनाथ)', 'Garbh Kalyanak'),
    ('Magh', 'Shukla', 'Trayodashi', '15. Bhagwan Dharmanath (धर्मनाथ)', 'Janma Kalyanak'),
    ('Magh', 'Shukla', 'Trayodashi', '15. Bhagwan Dharmanath (धर्मनाथ)', 'Tap Kalyanak'),
    ('Paush', 'Shukla', 'Purnima', '15. Bhagwan Dharmanath (धर्मनाथ)', 'Kevalgyan Kalyanak'),
    ('Jyeshtha', 'Shukla', 'Chaturthi', '15. Bhagwan Dharmanath (धर्मनाथ)', 'Moksha Kalyanak'),

    -- 16. Bhagwan Shantinath
    ('Bhadrapada', 'Shukla', 'Saptami', '16. Bhagwan Shantinath (शान्तिनाथ)', 'Garbh Kalyanak'),
    ('Jyeshtha', 'Krishna', 'Chaturdashi', '16. Bhagwan Shantinath (शान्तिनाथ)', 'Janma Kalyanak'),
    ('Jyeshtha', 'Krishna', 'Chaturdashi', '16. Bhagwan Shantinath (शान्तिनाथ)', 'Tap Kalyanak'),
    ('Paush', 'Shukla', 'Dashami', '16. Bhagwan Shantinath (शान्तिनाथ)', 'Kevalgyan Kalyanak'),
    ('Jyeshtha', 'Krishna', 'Chaturdashi', '16. Bhagwan Shantinath (शान्तिनाथ)', 'Moksha Kalyanak'),

    -- 17. Bhagwan Kunthunath
    ('Shravan', 'Krishna', 'Dashami', '17. Bhagwan Kunthunath (कुन्थुनाथ)', 'Garbh Kalyanak'),
    ('Vaishakh', 'Shukla', 'Pratipada', '17. Bhagwan Kunthunath (कुन्थुनाथ)', 'Janma Kalyanak'),
    ('Vaishakh', 'Shukla', 'Pratipada', '17. Bhagwan Kunthunath (कुन्थुनाथ)', 'Tap Kalyanak'),
    ('Chaitra', 'Shukla', 'Tritiya', '17. Bhagwan Kunthunath (कुन्थुनाथ)', 'Kevalgyan Kalyanak'),
    ('Vaishakh', 'Shukla', 'Pratipada', '17. Bhagwan Kunthunath (कुन्थुनाथ)', 'Moksha Kalyanak'),

    -- 18. Bhagwan Aranath
    ('Phalgun', 'Shukla', 'Tritiya', '18. Bhagwan Aranath (अरनाथ)', 'Garbh Kalyanak'),
    ('Margashirsha', 'Shukla', 'Chaturdashi', '18. Bhagwan Aranath (अरनाथ)', 'Janma Kalyanak'),
    ('Margashirsha', 'Shukla', 'Dashami', '18. Bhagwan Aranath (अरनाथ)', 'Tap Kalyanak'),
    ('Kartik', 'Shukla', 'Dwadashi', '18. Bhagwan Aranath (अरनाथ)', 'Kevalgyan Kalyanak'),
    ('Chaitra', 'Krishna', 'Amavasya', '18. Bhagwan Aranath (अरनाथ)', 'Moksha Kalyanak'),

    -- 19. Bhagwan Mallinath
    ('Chaitra', 'Shukla', 'Pratipada', '19. Bhagwan Mallinath (मल्लिनाथ)', 'Garbh Kalyanak'),
    ('Margashirsha', 'Shukla', 'Ekadashi', '19. Bhagwan Mallinath (मल्लिनाथ)', 'Janma Kalyanak'),
    ('Margashirsha', 'Shukla', 'Ekadashi', '19. Bhagwan Mallinath (मल्लिनाथ)', 'Tap Kalyanak'),
    ('Paush', 'Shukla', 'Dwitiya', '19. Bhagwan Mallinath (मल्लिनाथ)', 'Kevalgyan Kalyanak'),
    ('Phalgun', 'Shukla', 'Panchami', '19. Bhagwan Mallinath (मल्लिनाथ)', 'Moksha Kalyanak'),

    -- 20. Bhagwan Munisuvratnath
    ('Shravan', 'Krishna', 'Dwitiya', '20. Bhagwan Munisuvratnath (मुनिसुव्रतनाथ)', 'Garbh Kalyanak'),
    ('Vaishakh', 'Krishna', 'Dashami', '20. Bhagwan Munisuvratnath (मुनिसुव्रतनाथ)', 'Janma Kalyanak'),
    ('Vaishakh', 'Krishna', 'Dashami', '20. Bhagwan Munisuvratnath (मुनिसुव्रतनाथ)', 'Tap Kalyanak'),
    ('Vaishakh', 'Krishna', 'Navami', '20. Bhagwan Munisuvratnath (मुनिसुव्रतनाथ)', 'Kevalgyan Kalyanak'),
    ('Phalgun', 'Krishna', 'Dwadashi', '20. Bhagwan Munisuvratnath (मुनिसुव्रतनाथ)', 'Moksha Kalyanak'),

    -- 21. Bhagwan Naminath
    ('Ashwin', 'Krishna', 'Dwitiya', '21. Bhagwan Naminath (नमिनाथ)', 'Garbh Kalyanak'),
    ('Ashadh', 'Krishna', 'Dashami', '21. Bhagwan Naminath (नमिनाथ)', 'Janma Kalyanak'),
    ('Ashadh', 'Krishna', 'Dashami', '21. Bhagwan Naminath (नमिनाथ)', 'Tap Kalyanak'),
    ('Margashirsha', 'Shukla', 'Ekadashi', '21. Bhagwan Naminath (नमिनाथ)', 'Kevalgyan Kalyanak'),
    ('Vaishakh', 'Krishna', 'Chaturdashi', '21. Bhagwan Naminath (नमिनाथ)', 'Moksha Kalyanak'),

    -- 22. Bhagwan Neminath
    ('Kartik', 'Shukla', 'Shashthi', '22. Bhagwan Neminath (नेमिनाथ)', 'Garbh Kalyanak'),
    ('Shravan', 'Shukla', 'Shashthi', '22. Bhagwan Neminath (नेमिनाथ)', 'Janma Kalyanak'),
    ('Shravan', 'Shukla', 'Shashthi', '22. Bhagwan Neminath (नेमिनाथ)', 'Tap Kalyanak'),
    ('Ashwin', 'Shukla', 'Pratipada', '22. Bhagwan Neminath (नेमिनाथ)', 'Kevalgyan Kalyanak'),
    ('Ashadh', 'Shukla', 'Ashtami', '22. Bhagwan Neminath (नेमिनाथ)', 'Moksha Kalyanak'),

    -- 23. Bhagwan Parshvanath
    ('Vaishakh', 'Krishna', 'Dwitiya', '23. Bhagwan Parshvanath (पार्श्वनाथ)', 'Garbh Kalyanak'),
    ('Paush', 'Krishna', 'Ekadashi', '23. Bhagwan Parshvanath (पार्श्वनाथ)', 'Janma Kalyanak'),
    ('Paush', 'Krishna', 'Ekadashi', '23. Bhagwan Parshvanath (पार्श्वनाथ)', 'Tap Kalyanak'),
    ('Chaitra', 'Krishna', 'Chaturthi', '23. Bhagwan Parshvanath (पार्श्वनाथ)', 'Kevalgyan Kalyanak'),
    ('Shravan', 'Shukla', 'Saptami', '23. Bhagwan Parshvanath (पार्श्वनाथ)', 'Moksha Kalyanak'),

    -- 24. Bhagwan Mahavir Swami
    ('Ashadh', 'Shukla', 'Shashthi', '24. Bhagwan Mahavir Swami (महावीर)', 'Garbh Kalyanak'),
    ('Chaitra', 'Shukla', 'Trayodashi', '24. Bhagwan Mahavir Swami (महावीर)', 'Janma Kalyanak'),
    ('Margashirsha', 'Krishna', 'Dashami', '24. Bhagwan Mahavir Swami (महावीर)', 'Tap Kalyanak'),
    ('Vaishakh', 'Shukla', 'Dashami', '24. Bhagwan Mahavir Swami (महावीर)', 'Kevalgyan Kalyanak'),
    ('Kartik', 'Shukla', 'Dashami', '24. Bhagwan Mahavir Swami (महावीर)', 'Moksha Kalyanak')
),
ensure_tithis AS (
  INSERT INTO public.jain_tithis (tithi_key, month, paksha, tithi)
  SELECT DISTINCT
    month || ' ' || paksha || ' ' || tithi AS tithi_key,
    month,
    paksha,
    tithi
  FROM raw_kalyanak
  ON CONFLICT (tithi_key) DO NOTHING
)
INSERT INTO public.jain_kalyanak (tithi_key, tirthankar, kalyanak_type)
SELECT
  month || ' ' || paksha || ' ' || tithi AS tithi_key,
  tirthankar,
  kalyanak_type
FROM raw_kalyanak;
