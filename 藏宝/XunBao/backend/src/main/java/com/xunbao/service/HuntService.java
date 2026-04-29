package com.xunbao.service;

import com.xunbao.dto.VerifyTreasureDTO;
import com.xunbao.vo.HuntVO;

import java.math.BigDecimal;
import java.util.List;

public interface HuntService {

    HuntVO startHunt(Long treasureId, Long userId);

    HuntVO getHuntDetail(Long huntId, Long userId);

    HuntVO getHuntByTreasureId(Long treasureId, Long userId);

    void unlockClue(Long huntId, Long clueId, BigDecimal latitude, BigDecimal longitude, Long userId);

    boolean verifyTreasure(VerifyTreasureDTO dto, Long userId);

    void giveUpHunt(Long huntId, Long userId);

    List<HuntVO> getMyHunts(Long userId, Integer huntStatus, Integer pageNum, Integer pageSize);

    int getTreasureHuntCount(Long treasureId);
}
