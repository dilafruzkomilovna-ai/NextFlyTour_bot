class HomeController < ApplicationController
  def index
    @featured_tours = Tour.published.ordered.limit(6)
  end
end
