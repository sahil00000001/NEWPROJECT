export const TERMNAME_PATTERNS = /^[a-zA-Z0-9\s]+$/;
export const INVALID_USER =
  /User [\w.%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,} is not added to the application/;
export const INVALID_SSO_USER =
  /User [\w.%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,} is not authorised to access this application/;
export const ROLE_NAME = /^[\x20-\x7E]*$/;  
export const DESCRIPTION = /^(?!.*\s{2,})[^\x00-\x1F\x7F<>]*$/;
export const SITEURL_PATTERNS =
  /^(http|https):\/\/[a-zA-Z0-9\-\.]+\.[a-zA-Z]{2,3}(:[0-9]+)?(\/.*)?$/;
export const LONG_LAT_PATTERNS = /^[-+]?\d+(?:\.\d+)?$/;
export const PHONE = /^[0-9()\-\s]*$/;
export const NAME = /^[a-zA-Z\s\-'.]*$/;
export const EMAIL = /^\S+@\S+\.\S+$/;
export const SITENAME =/^(?!.*\s{2,})(?!\s)[\x21-\x7E]+(?: [\x21-\x7E]+)*(?<!\s)$/;
export const ASSETNAME = /^$|^(?!.*<\/?[A-Za-z][^>]*>)(?!.*&(?:lt|gt|amp|quot|apos);)[\x20-\x7E]+$/;
export const PLANT_TYPE =
  /^$|^(?!.*<\/?[A-Za-z][^>]*>)(?!.*&(?:lt|gt|amp|quot|apos);)[\x20-\x7E]+$/;
export const SITEASSETALIAS = /^$|^(?!.*<\/?[A-Za-z][^>]*>)(?!.*&(?:lt|gt|amp|quot|apos);)[\x20-\x7E]+$/;
export const EXTERNAL_URL_REGEX = /^https?:\/\//;
export const USER_EMAIL = /^[\w.+-]+@[\w.-]+\.\w+$/;
export const BUILDING_NAME = /^(?!.*\s{2})[A-Za-z0-9-]+(?:\s[A-Za-z0-9-]+)*$/;
export const MANUFACTURER_CONTACT_NAME =
 /^(?!.*<\/?[A-Za-z][^>]*>)(?!.*&(?:lt|gt|amp|quot|apos);)[\x20-\x7E]+$/;
export const MANUFACTURER_NAME = 
 /^(?!.*<\/?[A-Za-z][^>]*>)(?!.*&(?:lt|gt|amp|quot|apos);)[\x20-\x7E]{1,50}$/;
export const NO_LEADING_TRAILING_SPACES = /^[a-zA-Z0-9\s\-'.]*$/;
export const NO_LEADING_TRAILING_SPACES_ONLY_CHECK_SPACE =
  /^(?!\s).*(?<!\s)$|^$/;
export const NO_LEADING_TRAILING_SPACES_DESCRIPTION =
  /^[a-zA-Z0-9\s\-'.!@#$%^&*()]*$/;
export const FREE_TEXT_FIELD = /^(?! ).*(?<! )$/;
export const MANUFACTURER_EMAIL =
  /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
export const MANUFACTURER_ADDRESS = /^[a-zA-Z0-9\s,-]+$/;
export const MANUFACTURER_NUMBER = /^[0-9\+\(\)\-\s]+$/;
export const ASSET_COMMENT = /^[a-zA-Z0-9\s,-]+$/;
export const MONTH_YEAR_REGEX = /^[A-Za-z]+\s\d{4}$/;
export const ROOM_NAME = /^[a-zA-Z0-9\s\-]*$/;
export const LOCATION_NAME = /^[a-zA-Z0-9\s\-'.]*$/;
export const NO_HTML_TAGS = /^[^<>]*$/;
export const DASHBOARD_NAME = /^[^\s]+(?: [^\s]+)*$/;
export const DASHBOARD_DESCRIPTION = /^(?!.*<[^>]+>).*$/;
export const WORKFLOW_NAME = /^(?!.*\s{2})[A-Za-z0-9]+(?:\s[A-Za-z0-9]+)*$/;
export const CLIENT_REFERENCE_ID = /^[A-Za-z0-9\s]+$/;
export const START_DATE = /^\d{4}-\d{2}-\d{2}$/;
export const END_DATE = /^\d{4}-\d{2}-\d{2}$/;
export const REASON = /^[^<>]*$/;
export const FILEPATH = /^[^<>]*$/;
export const DECIMAL_LIMIT_2 = /^(\d+(\.\d{1,2})?)?$/;
export const ALPHANUMERIC = /^[A-Za-z0-9 ]+$/;
export const ALPHANUMERIC_TYPE_1 = 
/^[a-zA-Z0-9 _,-.()$&{}|]*$/;
export const ASSET_MODEL_NUMBER_VALIDATION = 
/^$|^(?!.*<\/?[A-Za-z][^>]*>)(?!.*&(?:lt|gt|amp|quot|apos);)[\x20-\x7E]+$/;
export const NO_TRAILING_SPACES = /^(?! ).*(?<! )$/;
export const NUMBERS_ONLY = /^(\d*\.?\d*)$/;
export const WHOLE_NUMBERS_ONLY = /^[0-9]+$/;
export const SINGLE_SPACE_BETWEEN_WORDS = /^([^\s]+(?: [^\s]+)*)?$/;
export const SINGLE_SPACE_BETWEEN_WORDS_BUT_ALLOW_SPECIAL_CHARATERS =


  /^(?!.*\s\s)[A-Za-z0-9_\-\.,]*(?:\s[A-Za-z0-9_\-\.,]*)*$/;
export const NUMBER_ONE_TO_HUNDRED = /^(100|[1-9][0-9]?)$/;
export const NUMBER_ONE_TO_THOUSAND = /^(1000|[1-9][0-9][0-9]?)$/;
export const NUMBER_ONE_TO_TEN_BILLION_DECIMALS =
  /^(?:[1-9]\d{0,9})(?:\.\d{1,2})?$/;
export const MATCH_QR_CODE_DATA =
  /^(?:https?:\/\/)?[^\/]+\/(?:[^\/]+\/(.+)|([^\/]+))$/;
   