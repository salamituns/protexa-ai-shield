-- Enable password leak protection and strengthen password policies
ALTER DATABASE postgres SET password_enable_breach_check = 'on';

-- Set minimum password length
ALTER DATABASE postgres SET password_min_length = 8;

-- Enable password dictionary check
ALTER DATABASE postgres SET password_dictionary_check = 'on';