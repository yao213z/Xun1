package com.xunbao.common;

public class Constant {

    public static final String DEFAULT_PASSWORD = "123456";

    public static final String JWT_BLACK_LIST_PREFIX = "jwt:blacklist:";

    public static final String VERIFY_CODE_PREFIX = "verify:code:";

    public static final String USER_ONLINE_PREFIX = "user:online:";

    public static final String TREASURE_VIEW_COUNT_PREFIX = "treasure:view:";

    public static final String LOCATION_CACHE_PREFIX = "location:cache:";

    public static class UserStatus {
        public static final int DISABLED = 0;
        public static final int ENABLED = 1;
        public static final int PENDING = 2;
    }

    public static class TreasureType {
        public static final int TRADITIONAL = 1;
        public static final int VIRTUAL = 2;
        public static final int MULTI_STAGE = 3;
        public static final int EVENT = 4;
    }

    public static class TreasureSize {
        public static final int MICRO = 1;
        public static final int SMALL = 2;
        public static final int NORMAL = 3;
        public static final int LARGE = 4;
        public static final int OTHER = 5;
    }

    public static class AuditStatus {
        public static final int PENDING = 0;
        public static final int APPROVED = 1;
        public static final int REJECTED = 2;
    }

    public static class HuntStatus {
        public static final int IN_PROGRESS = 0;
        public static final int FOUND = 1;
        public static final int DNF = 2;
        public static final int GAVE_UP = 3;
    }

    public static class VerifyMethod {
        public static final int GPS = 1;
        public static final int QR_CODE = 2;
        public static final int MANUAL = 3;
    }

    public static class ClueType {
        public static final int TEXT = 1;
        public static final int IMAGE = 2;
        public static final int COORDINATE = 3;
        public static final int PUZZLE = 4;
        public static final int AUDIO = 5;
    }

    public static class TargetType {
        public static final int TREASURE = 1;
        public static final int LOG = 2;
        public static final int COMMENT = 3;
        public static final int USER = 4;
    }

    public static class TimelineType {
        public static final int PUBLISH_TREASURE = 1;
        public static final int FIND_TREASURE = 2;
        public static final int GET_BADGE = 3;
        public static final int PUBLISH_LOG = 4;
        public static final int CHECKIN = 5;
    }

    public static class PointsType {
        public static final int REGISTER = 1;
        public static final int FIND_TREASURE = 2;
        public static final int PUBLISH_TREASURE = 3;
        public static final int ACHIEVEMENT = 4;
        public static final int CONTINUOUS_CHECKIN = 5;
        public static final int SYSTEM_REWARD = 6;
        public static final int CONSUME = 7;
    }

    public static class BadgeType {
        public static final int BEGINNER = 1;
        public static final int EXPLORER = 2;
        public static final int COLLECTOR = 3;
        public static final int SOCIAL = 4;
        public static final int EVENT = 5;
        public static final int RARE = 6;
    }

    public static class BadgeRarity {
        public static final int NORMAL = 1;
        public static final int RARE = 2;
        public static final int EPIC = 3;
        public static final int LEGENDARY = 4;
    }

    public static class Gender {
        public static final int UNKNOWN = 0;
        public static final int MALE = 1;
        public static final int FEMALE = 2;
    }

    public static class ImageType {
        public static final int COVER = 1;
        public static final int DETAIL = 2;
        public static final int CLUE = 3;
        public static final int OTHER = 4;
    }
}
