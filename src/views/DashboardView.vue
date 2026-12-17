<script setup lang="ts">
import {
  ArrowUp,
  Bowl,
  Collection,
  KnifeFork,
  Avatar,
} from '@element-plus/icons-vue'

const summaryCards = [
  { label: '菜品总数', value: '128', unit: '道', change: '+12%', icon: KnifeFork, color: 'green' },
  { label: '家庭菜谱', value: '86', unit: '份', change: '+8%', icon: Collection, color: 'peach' },
  { label: '食材条目', value: '342', unit: '种', change: '+5%', icon: Bowl, color: 'blue' },
  { label: '加入家庭', value: '56', unit: '个', change: '+16%', icon: Avatar, color: 'lavender' },
]

const popularDishes = [
  { name: '红烧肉', category: '家常热菜', count: '36 次收藏', score: '98' },
  { name: '清蒸鲈鱼', category: '家常热菜', count: '29 次收藏', score: '86' },
  { name: '番茄炒蛋', category: '快手家常', count: '24 次收藏', score: '72' },
]

const weekActivity = [
  { day: '周一', height: '48%' },
  { day: '周二', height: '67%' },
  { day: '周三', height: '52%' },
  { day: '周四', height: '82%' },
  { day: '周五', height: '62%' },
  { day: '周六', height: '95%' },
  { day: '周日', height: '72%' },
]

const latestUpdates = [
  { title: '王阿姨更新了「红烧肉」菜谱', time: '10 分钟前', type: '菜谱' },
  { title: '李叔叔创建了家庭「李家饭桌」', time: '1 小时前', type: '家庭' },
  { title: '陈女士添加了 3 种新食材', time: '昨天 16:42', type: '食材' },
]
</script>

<template>
  <section>
    <div class="welcome-row">
      <div>
        <div class="page-eyebrow">TUESDAY, MAY 20, 2025</div>
        <h1>早上好，管理员 <span>☀</span></h1>
        <p>今天也来看看家宴里有哪些新鲜事。</p>
      </div>
      <div class="welcome-note">
        <span class="welcome-note-icon">✿</span>
        <span>好好吃饭，<strong>认真生活</strong></span>
      </div>
    </div>

    <div class="summary-grid">
      <article v-for="card in summaryCards" :key="card.label" class="summary-card section-card">
        <div class="summary-card-top">
          <div class="summary-icon" :class="card.color"><el-icon><component :is="card.icon" /></el-icon></div>
          <span class="summary-change"><el-icon><ArrowUp /></el-icon>{{ card.change }}</span>
        </div>
        <div class="summary-label">{{ card.label }}</div>
        <div class="summary-value">{{ card.value }}<small>{{ card.unit }}</small></div>
        <div class="summary-footnote">较上月有所增长</div>
      </article>
    </div>

    <div class="dashboard-grid">
      <article class="section-card activity-card">
        <div class="card-heading">
          <div><h2>平台活跃度</h2><p>近一周家庭菜单更新情况</p></div>
          <el-tag effect="plain" size="small">本周</el-tag>
        </div>
        <div class="activity-total"><strong>1,286</strong><span>次互动</span><em>+12.8%</em></div>
        <div class="chart-area">
          <div class="chart-gridlines"><i></i><i></i><i></i></div>
          <div v-for="item in weekActivity" :key="item.day" class="chart-column">
            <div class="chart-bar" :style="{ height: item.height }"></div>
            <span>{{ item.day }}</span>
          </div>
        </div>
      </article>

      <article class="section-card popular-card">
        <div class="card-heading">
          <div><h2>人气菜品</h2><p>本周最受欢迎的家常味道</p></div>
          <RouterLink class="text-link" to="/dishes">查看全部</RouterLink>
        </div>
        <div class="popular-list">
          <div v-for="(dish, index) in popularDishes" :key="dish.name" class="popular-item">
            <span class="dish-rank" :class="{ 'top-rank': index === 0 }">0{{ index + 1 }}</span>
            <div class="dish-thumb" :class="`dish-thumb-${index + 1}`">
              <el-icon><KnifeFork /></el-icon>
            </div>
            <div class="dish-info"><strong>{{ dish.name }}</strong><span>{{ dish.category }} · {{ dish.count }}</span></div>
            <strong class="dish-score">{{ dish.score }}<small>分</small></strong>
          </div>
        </div>
      </article>

      <article class="section-card updates-card">
        <div class="card-heading">
          <div><h2>最近动态</h2><p>社区里的新鲜事</p></div>
          <span class="live-dot">实时</span>
        </div>
        <div class="update-list">
          <div v-for="update in latestUpdates" :key="update.title" class="update-item">
            <span class="update-dot"></span>
            <div class="update-copy"><strong>{{ update.title }}</strong><span>{{ update.time }}</span></div>
            <el-tag effect="plain" size="small">{{ update.type }}</el-tag>
          </div>
        </div>
      </article>

      <article class="section-card welcome-card">
        <div class="welcome-card-flower">❋</div>
        <div class="page-eyebrow">A LITTLE REMINDER</div>
        <h2>家的味道，<br />从每一餐开始。</h2>
        <p>把熟悉的味道好好收起来，<br />让爱在餐桌上继续传递。</p>
        <RouterLink to="/recipes">去看看家庭菜谱 <span>→</span></RouterLink>
      </article>
    </div>
  </section>
</template>

<style scoped>
.welcome-row {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  margin-bottom: 24px;
}

.welcome-row h1 {
  margin: 0;
  color: #2b3a31;
  font-size: 25px;
  font-weight: 600;
  letter-spacing: -0.5px;
}

.welcome-row h1 span {
  color: #d7a65a;
  font-size: 20px;
}

.welcome-row p {
  margin-top: 7px;
  color: #8e9991;
  font-size: 12px;
}

.welcome-note {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 10px 14px;
  color: #8b948b;
  background: #fbf8ef;
  border: 1px solid #f3eddd;
  border-radius: 9px;
  font-size: 11px;
}

.welcome-note strong {
  color: #6b725d;
  font-weight: 600;
}

.welcome-note-icon {
  color: #c99d5f;
  font-size: 17px;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 15px;
  margin-bottom: 17px;
}

.summary-card {
  min-height: 155px;
  padding: 17px 18px 14px;
}

.summary-card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.summary-icon {
  display: grid;
  width: 34px;
  height: 34px;
  place-items: center;
  border-radius: 10px;
  font-size: 17px;
}

.summary-icon.green { color: #5d8064; background: #edf4ec; }
.summary-icon.peach { color: #bd8963; background: #faf0e8; }
.summary-icon.blue { color: #6a8a91; background: #edf4f4; }
.summary-icon.lavender { color: #8b779a; background: #f3eff6; }

.summary-change {
  display: flex;
  align-items: center;
  gap: 2px;
  color: #719477;
  font-size: 10px;
}

.summary-label {
  margin-top: 12px;
  color: #89948c;
  font-size: 11px;
}

.summary-value {
  margin-top: 3px;
  color: #2d3b32;
  font-size: 25px;
  font-weight: 600;
  letter-spacing: -0.5px;
  line-height: 1.2;
}

.summary-value small {
  margin-left: 4px;
  color: #87928a;
  font-size: 11px;
  font-weight: 400;
}

.summary-footnote {
  margin-top: 5px;
  color: #adb5ae;
  font-size: 9px;
}

.dashboard-grid {
  display: grid;
  grid-template-columns: 1.2fr 0.8fr;
  gap: 16px;
}

.activity-card,
.popular-card,
.updates-card,
.welcome-card {
  min-width: 0;
  padding: 20px 21px;
}

.card-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
}

.card-heading h2 {
  margin: 0;
  color: #38473e;
  font-size: 13px;
  font-weight: 600;
}

.card-heading p {
  margin-top: 5px;
  color: #a0aaa2;
  font-size: 10px;
}

.card-heading .el-tag {
  color: #829087;
  border-color: #e8ece8;
  font-size: 9px;
}

.activity-total {
  display: flex;
  align-items: baseline;
  gap: 7px;
  margin-top: 17px;
}

.activity-total strong {
  color: #304036;
  font-size: 25px;
  font-weight: 600;
}

.activity-total span {
  color: #939e96;
  font-size: 10px;
}

.activity-total em {
  color: #719477;
  font-size: 9px;
  font-style: normal;
}

.chart-area {
  position: relative;
  display: flex;
  height: 142px;
  align-items: flex-end;
  justify-content: space-around;
  gap: 9px;
  margin-top: 10px;
  padding: 0 7px 21px;
}

.chart-gridlines {
  position: absolute;
  inset: 4px 0 25px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.chart-gridlines i {
  border-top: 1px dashed #edf0ed;
}

.chart-column {
  z-index: 1;
  display: flex;
  height: 100%;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
}

.chart-column span {
  color: #a2aaa4;
  font-size: 9px;
}

.chart-bar {
  width: min(24px, 70%);
  min-height: 15px;
  background: #dce9dc;
  border-radius: 5px 5px 2px 2px;
}

.chart-column:nth-child(7) .chart-bar {
  background: #6b8c70;
}

.text-link {
  color: #67836d;
  font-size: 10px;
}

.popular-list {
  margin-top: 14px;
}

.popular-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 11px 0;
  border-bottom: 1px solid #f1f3f0;
}

.popular-item:last-child {
  border-bottom: 0;
}

.dish-rank {
  color: #a4ada6;
  font-size: 10px;
  font-weight: 600;
}

.dish-rank.top-rank {
  color: #c39456;
}

.dish-thumb {
  display: grid;
  width: 34px;
  height: 34px;
  place-items: center;
  border-radius: 9px;
  font-size: 15px;
}

.dish-thumb-1 { color: #a76e45; background: #f7e9dc; }
.dish-thumb-2 { color: #66878b; background: #eaf2ef; }
.dish-thumb-3 { color: #8a8b5e; background: #f2f1e2; }

.dish-info {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 4px;
}

.dish-info strong {
  overflow: hidden;
  color: #435147;
  font-size: 11px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dish-info span {
  color: #a0aaa2;
  font-size: 9px;
}

.dish-score {
  color: #526e58;
  font-size: 12px;
}

.dish-score small {
  margin-left: 2px;
  color: #9da69f;
  font-size: 9px;
  font-weight: 400;
}

.updates-card {
  padding-bottom: 14px;
}

.live-dot {
  display: flex;
  align-items: center;
  gap: 5px;
  color: #729178;
  font-size: 9px;
}

.live-dot::before {
  width: 6px;
  height: 6px;
  background: #84aa88;
  border-radius: 50%;
  content: '';
}

.update-list {
  margin-top: 14px;
}

.update-item {
  display: flex;
  align-items: center;
  gap: 9px;
  min-height: 51px;
  border-bottom: 1px solid #f1f3f0;
}

.update-item:last-child {
  border-bottom: 0;
}

.update-dot {
  width: 7px;
  height: 7px;
  flex: 0 0 auto;
  background: #a7bba8;
  border-radius: 50%;
}

.update-copy {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 4px;
}

.update-copy strong {
  overflow: hidden;
  color: #556259;
  font-size: 10px;
  font-weight: 500;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.update-copy span {
  color: #a2aaa4;
  font-size: 9px;
}

.update-item .el-tag {
  height: 20px;
  color: #819087;
  border-color: #edf0ed;
  font-size: 9px;
}

.welcome-card {
  position: relative;
  overflow: hidden;
  background: #eef3eb;
  border-color: #e9eee5;
}

.welcome-card-flower {
  position: absolute;
  top: -19px;
  right: 7px;
  color: rgba(100, 133, 100, 0.1);
  font-size: 125px;
  line-height: 1;
}

.welcome-card .page-eyebrow {
  position: relative;
  margin: 1px 0 14px;
  color: #92a28e;
  font-size: 9px;
}

.welcome-card h2 {
  position: relative;
  margin: 0;
  color: #455e49;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.6;
}

.welcome-card p {
  position: relative;
  margin-top: 10px;
  color: #849385;
  font-size: 10px;
  line-height: 1.8;
}

.welcome-card a {
  position: relative;
  display: inline-flex;
  gap: 7px;
  margin-top: 15px;
  color: #56775d;
  font-size: 10px;
  font-weight: 600;
}

@media (max-width: 1100px) {
  .summary-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 720px) {
  .welcome-row {
    align-items: flex-start;
    flex-direction: column;
    gap: 14px;
  }

  .welcome-note {
    align-self: flex-start;
  }

  .dashboard-grid {
    grid-template-columns: 1fr;
  }

  .summary-card {
    min-height: 140px;
    padding: 14px;
  }

  .summary-grid {
    gap: 10px;
  }
}
</style>
