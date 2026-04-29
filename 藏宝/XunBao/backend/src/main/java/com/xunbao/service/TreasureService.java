package com.xunbao.service;

import com.xunbao.common.PageResult;
import com.xunbao.dto.ClueDTO;
import com.xunbao.dto.TreasureCreateDTO;
import com.xunbao.dto.TreasureQueryDTO;
import com.xunbao.vo.ClueVO;
import com.xunbao.vo.TreasureVO;

import java.math.BigDecimal;
import java.util.List;

public interface TreasureService {

    PageResult<TreasureVO> getTreasureList(TreasureQueryDTO queryDTO, Long currentUserId);

    TreasureVO getTreasureDetail(Long treasureId, Long currentUserId);

    Long createTreasure(TreasureCreateDTO dto, Long userId);

    void updateTreasure(Long treasureId, TreasureCreateDTO dto, Long userId);

    void publishTreasure(Long treasureId, Long userId);

    void deleteTreasure(Long treasureId, Long userId);

    List<TreasureVO> getNearbyTreasures(BigDecimal latitude, BigDecimal longitude, 
                                           Integer radius, Integer pageSize, Long currentUserId);

    List<TreasureVO> getMyCreatedTreasures(Long userId, Integer pageNum, Integer pageSize);

    List<ClueVO> getTreasureClues(Long treasureId, Long currentUserId);

    void auditTreasure(Long treasureId, Integer auditStatus, String auditRemark, Long auditUserId);

    void toggleFavorite(Long treasureId, Long userId);

    List<TreasureVO> getMyFavorites(Long userId, Integer pageNum, Integer pageSize);
}
