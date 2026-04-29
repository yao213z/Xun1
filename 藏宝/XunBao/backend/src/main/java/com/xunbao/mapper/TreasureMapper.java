package com.xunbao.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.xunbao.entity.Treasure;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.math.BigDecimal;
import java.util.List;

@Mapper
public interface TreasureMapper extends BaseMapper<Treasure> {

    @Select("SELECT t.*, " +
            "ST_Distance_Sphere(POINT(t.longitude, t.latitude), POINT(#{longitude}, #{latitude})) AS distance " +
            "FROM treasure t " +
            "WHERE t.is_published = 1 AND t.audit_status = 1 AND t.status = 1 AND t.deleted = 0 " +
            "AND ST_Distance_Sphere(POINT(t.longitude, t.latitude), POINT(#{longitude}, #{latitude})) <= #{radius} " +
            "ORDER BY distance ASC " +
            "LIMIT #{pageSize}")
    List<Treasure> findNearbyTreasures(
            @Param("latitude") BigDecimal latitude,
            @Param("longitude") BigDecimal longitude,
            @Param("radius") Integer radius,
            @Param("pageSize") Integer pageSize
    );
}
